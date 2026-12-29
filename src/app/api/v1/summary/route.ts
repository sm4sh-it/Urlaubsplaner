import { createHash, timingSafeEqual } from "crypto"
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCalendarData } from "@/app/actions"
import {
  DEFAULT_TRIP_STATUSES,
  DEFAULT_TRIP_TYPES,
  VALID_INCLUDE_TOKENS,
  buildApiSummary,
  buildPackingApiData,
  buildUniqueProfileSlugs,
  filterProfiles,
  getTodayInTimeZone,
  type NextPackingListSummary,
  type PackingSummary,
  type PersonalPackingStats,
  type ProfileNextPackingListSummary,
  type SchoolVacationItem,
} from "@/lib/apiSummary"
import type { CalendarEntry, EntryType, Profile, Trip } from "@/types"

export const dynamic = "force-dynamic"

const INCLUDE_ALIASES: Record<string, string> = {
  upcoming_trips: "trips",
  school_vacations: "vacations",
}

function getCorsHeaders(): Record<string, string> {
  const origin = process.env.API_CORS_ORIGIN?.trim()
  if (!origin) return {}
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "Authorization, X-API-Key",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    Vary: "Origin",
  }
}

function baseHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    "Cache-Control": "no-store",
    ...getCorsHeaders(),
    ...extra,
  }
}

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value).digest()
}

function extractApiKey(request: Request): string | null {
  const authHeader = request.headers.get("authorization")
  if (authHeader) {
    const match = authHeader.match(/^Bearer\s+(.+)$/i)
    if (match?.[1]?.trim()) {
      return match[1].trim()
    }
  }
  const xApiKey = request.headers.get("x-api-key")?.trim()
  return xApiKey || null
}

function checkAuth(request: Request): NextResponse | null {
  const configuredKey = process.env.API_KEY?.trim() || ""
  const authEnabled = process.env.AUTH_ENABLED !== "false"

  if (!configuredKey) {
    if (authEnabled) {
      return NextResponse.json(
        { error: "External API is disabled. Configure API_KEY in environment variables." },
        { status: 503, headers: baseHeaders() }
      )
    }
    return null
  }

  const providedKey = extractApiKey(request)
  if (!providedKey) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: baseHeaders({ "WWW-Authenticate": "Bearer" }) }
    )
  }

  const matches = timingSafeEqual(sha256Buffer(providedKey), sha256Buffer(configuredKey))
  if (!matches) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: baseHeaders({ "WWW-Authenticate": "Bearer" }) }
    )
  }

  return null
}

function parseStrictInt(
  raw: string | null,
  name: string,
  min: number,
  max: number
): { value: number | null; error: string | null } {
  if (raw === null || raw.trim() === "") return { value: null, error: null }
  if (!/^\d+$/.test(raw.trim())) {
    return { value: null, error: `Invalid '${name}' parameter: expected integer between ${min} and ${max}.` }
  }
  const parsed = Number.parseInt(raw.trim(), 10)
  if (parsed < min || parsed > max) {
    return { value: null, error: `Invalid '${name}' parameter: expected integer between ${min} and ${max}.` }
  }
  return { value: parsed, error: null }
}

function parseCommaList(raw: string | null): string[] | null {
  if (raw === null || raw.trim() === "") return null
  const items = raw
    .split(",")
    .map(item => item.trim())
    .filter(Boolean)
  return items.length > 0 ? items : null
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: baseHeaders() })
}

export async function GET(request: Request) {
  const authError = checkAuth(request)
  if (authError) return authError

  const { searchParams } = new URL(request.url)
  const { today, currentYear, timeZone } = getTodayInTimeZone()

  const yearParam = parseStrictInt(searchParams.get("year"), "year", 2022, 2100)
  if (yearParam.error) {
    return NextResponse.json({ error: yearParam.error }, { status: 400, headers: baseHeaders() })
  }
  const year = yearParam.value ?? currentYear

  const limitParam = parseStrictInt(searchParams.get("limit"), "limit", 1, 20)
  if (limitParam.error) {
    return NextResponse.json({ error: limitParam.error }, { status: 400, headers: baseHeaders() })
  }
  const limit = limitParam.value ?? 5

  const expiryWarningParam = parseStrictInt(
    searchParams.get("expiryWarningDays"),
    "expiryWarningDays",
    0,
    365
  )
  if (expiryWarningParam.error) {
    return NextResponse.json({ error: expiryWarningParam.error }, { status: 400, headers: baseHeaders() })
  }

  const rawInclude = parseCommaList(searchParams.get("include"))
  const include = new Set<string>()
  const validIncludeSet = new Set<string>(VALID_INCLUDE_TOKENS)
  if (rawInclude) {
    for (const rawToken of rawInclude) {
      const normalized = INCLUDE_ALIASES[rawToken.toLowerCase()] ?? rawToken.toLowerCase()
      if (!validIncludeSet.has(normalized)) {
        return NextResponse.json(
          {
            error: `Invalid 'include' token: '${rawToken}'. Allowed values: ${VALID_INCLUDE_TOKENS.join(", ")}.`,
          },
          { status: 400, headers: baseHeaders() }
        )
      }
      include.add(normalized)
    }
  }

  const tripStatuses = parseCommaList(searchParams.get("statuses")) ?? [...DEFAULT_TRIP_STATUSES]
  const tripTypes = parseCommaList(searchParams.get("types")) ?? [...DEFAULT_TRIP_TYPES]
  const rawProfileFilter = searchParams.get("profile")

  try {
    const [profilesRaw, entriesRaw, overridesRaw, tripsRaw] = await Promise.all([
      prisma.profile.findMany({ orderBy: { createdAt: "asc" } }),
      prisma.entry.findMany(),
      prisma.profileYearOverride.findMany(),
      prisma.trip.findMany({
        include: { profiles: { select: { id: true } } },
        orderBy: [{ startDate: "asc" }, { endDate: "asc" }],
      }),
    ])

    const allProfiles: Profile[] = profilesRaw.filter(p => p.id !== "ALLE_FERIEN")
    const slugMap = buildUniqueProfileSlugs(allProfiles)
    const selectedProfiles = filterProfiles(allProfiles, slugMap, rawProfileFilter)

    if (rawProfileFilter?.trim() && selectedProfiles.length === 0) {
      return NextResponse.json(
        {
          error: "No matching profile found",
          available_profiles: allProfiles.map(p => ({
            id: p.id,
            name: p.name,
            slug: slugMap.get(p.id),
          })),
        },
        { status: 404, headers: baseHeaders() }
      )
    }

    const entries: CalendarEntry[] = entriesRaw.map(e => ({
      id: e.id,
      date: e.date,
      type: e.type as EntryType,
      profileId: e.profileId,
    }))
    const trips = tripsRaw as unknown as Trip[]

    const holidaysByState: Record<string, Record<string, string>> = {}
    const schoolVacationsByState: Record<string, SchoolVacationItem[]> = {}

    if (selectedProfiles.length > 0) {
      const selectedProfileIdSet = new Set(selectedProfiles.map(p => p.id))
      let latestUpcomingYear = Math.max(year, currentYear + 1)
      for (const entry of entries) {
        if (!selectedProfileIdSet.has(entry.profileId) || entry.date < today) continue
        const entryYear = parseInt(entry.date.slice(0, 4), 10)
        if (Number.isFinite(entryYear) && entryYear > latestUpcomingYear) {
          latestUpcomingYear = entryYear
        }
      }
      for (const trip of trips) {
        if (trip.endDate < today || !trip.profiles.some(p => selectedProfileIdSet.has(p.id))) continue
        const endYear = parseInt(trip.endDate.slice(0, 4), 10)
        if (Number.isFinite(endYear) && endYear > latestUpcomingYear) {
          latestUpcomingYear = endYear
        }
      }

      const uniqueStates = Array.from(new Set(selectedProfiles.map(p => p.stateCode || "NW")))
      const minStartYear = Math.max(2022, Math.min(...selectedProfiles.map(p => p.startYear ?? 2022)))
      const maxFetchYear = Math.min(currentYear + 4, latestUpcomingYear)

      const tasks: Promise<void>[] = []

      for (const stateCode of uniqueStates) {
        holidaysByState[stateCode] = {}
        schoolVacationsByState[stateCode] = []

        for (let y = minStartYear; y <= maxFetchYear; y++) {
          tasks.push(
            getCalendarData(y, stateCode)
              .then(data => {
                Object.assign(holidaysByState[stateCode], data.holidays)
                schoolVacationsByState[stateCode].push(...data.vacations)
              })
              .catch(() => {
                // Keep summary responsive even if external holiday/vacation API is temporarily unreachable
              })
          )
        }
      }

      await Promise.all(tasks)
    }

    let packingByTripId: Record<string, PackingSummary> = {}
    let packingByTripIdAndProfile: Record<string, Record<string, PersonalPackingStats>> = {}
    let nextPackingList: NextPackingListSummary | null = null
    let nextPackingListByProfile: Record<string, ProfileNextPackingListSummary> = {}

    if (include.has("packing")) {
      const packingLists = await prisma.tripPackingList.findMany({
        select: {
          id: true,
          tripId: true,
          title: true,
          startDate: true,
          endDate: true,
          trip: {
            select: {
              startDate: true,
              endDate: true,
              status: true,
              profiles: { select: { id: true } },
            },
          },
          participants: {
            select: { id: true, profileId: true },
          },
          items: {
            select: {
              title: true,
              isPacked: true,
              needsPurchase: true,
              isShared: true,
              assigneeId: true,
              order: true,
            },
          },
        },
      })

      const packingData = buildPackingApiData(
        packingLists,
        today,
        new Set(selectedProfiles.map(p => p.id))
      )
      packingByTripId = packingData.packingByTripId
      packingByTripIdAndProfile = packingData.packingByTripIdAndProfile
      nextPackingList = packingData.nextPackingList
      nextPackingListByProfile = packingData.nextPackingListByProfile
    }

    const summary = buildApiSummary({
      profiles: selectedProfiles,
      slugMap,
      year,
      today,
      currentYear,
      timeZone,
      overrides: overridesRaw,
      entries,
      trips,
      holidaysByState,
      schoolVacationsByState,
      packingByTripId,
      packingByTripIdAndProfile,
      nextPackingList,
      nextPackingListByProfile,
      options: {
        tripStatuses,
        tripTypes,
        expiryWarningDays: expiryWarningParam.value,
        include,
        limit,
      },
    })

    return NextResponse.json(summary, { status: 200, headers: baseHeaders() })
  } catch (error) {
    console.error("Error building /api/v1/summary:", error)
    return NextResponse.json(
      { error: "Failed to build vacation summary" },
      { status: 500, headers: baseHeaders() }
    )
  }
}
