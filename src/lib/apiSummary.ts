import type { CalendarEntry, Profile, ProfileYearOverride, Trip } from "@/types"
import { getProfileStatsForYear } from "@/lib/profileUtils"
import { getTripDayVacationCost, isVacationCostingDay, tripOverlapsYear } from "@/lib/tripUtils"
import { calculateHolidayEfficiency } from "@/lib/statisticsUtils"
import { calculatePackingStats } from "@/lib/packingUtils"

export const DEFAULT_TIME_ZONE = "Europe/Berlin"
export const DEFAULT_TRIP_STATUSES = ["Gebucht", "In Planung"] as const
export const DEFAULT_TRIP_TYPES = ["Urlaub"] as const
export const VALID_INCLUDE_TOKENS = ["trips", "vacations", "stats", "sick", "costs", "packing"] as const
export const MAX_API_PURCHASE_ITEMS = 20

const LEAVE_ACCOUNTING_STATUSES = ["In Planung", "Gebucht", "Abgeschlossen"]
const BRIDGE_DAY_TRIP_TYPES = [
  "Urlaub",
  "Sabbatical",
  "Sonderurlaub",
  "Überstundenabbau",
  "Wanderurlaub",
  "Städtetrip",
  "Strandurlaub",
  "Heimatbesuch",
  "Rundreise",
  "Skiurlaub",
  "Wellness",
  "Roadtrip",
  "Aktivurlaub",
  "Kombi-Reise",
]

export interface SchoolVacationItem {
  start: string
  end: string
  name: string
  stateCode?: string
}

export interface SummaryOptions {
  tripStatuses: string[]
  tripTypes: string[]
  expiryWarningDays: number | null
  include: Set<string>
  limit: number
}

export interface HolidayBlockSummary {
  start_date: string
  end_date: string
  total_free_days: number
  used_vacation_days: number
  multiplier: number
  holidays: string[]
}

export interface SchoolVacationSummary {
  name: string
  start_date: string
  end_date: string
  days_until: number
  is_active: boolean
  state_code: string
}

export interface PackingSummary {
  id: string
  title: string
  total_items: number
  packed_items: number
  remaining_items: number
  percent: number
  needs_purchase: number
  unassigned_shared: number
  purchase_items: string[]
}

export interface PackingSummaryInput {
  id: string
  title: string
  total_items: number
  packed_items: number
  remaining_items?: number
  percent: number
  needs_purchase: number
  unassigned_shared: number
  purchase_items?: string[]
}

export interface PersonalPackingStats {
  my_total_items: number
  my_packed_items: number
  my_remaining_items: number
  my_percent: number
  my_needs_purchase: number
  my_purchase_items: string[]
}

export interface ProfilePackingSummary extends PackingSummary, PersonalPackingStats {}

export interface NextPackingListSummary extends PackingSummary {
  trip_id: string | null
  start_date: string | null
  end_date: string | null
  days_until: number | null
  is_active: boolean
}

export interface ProfileNextPackingListSummary extends NextPackingListSummary, PersonalPackingStats {}

export interface RawPackingItemInput {
  title: string
  isPacked: boolean
  needsPurchase: boolean
  isShared: boolean
  assigneeId: string | null
  order: number
}

export interface RawPackingListInput {
  id: string
  tripId: string | null
  title: string
  startDate: string | null
  endDate: string | null
  trip?: {
    startDate: string
    endDate: string
    status?: string
    profiles: { id: string }[]
  } | null
  participants: { id: string; profileId: string | null }[]
  items: RawPackingItemInput[]
}

export interface PackingApiData {
  packingByTripId: Record<string, PackingSummary>
  packingByTripIdAndProfile: Record<string, Record<string, PersonalPackingStats>>
  nextPackingList: NextPackingListSummary | null
  nextPackingListByProfile: Record<string, ProfileNextPackingListSummary>
}

export interface TripSummaryItem {
  id: string
  title: string
  start_date: string
  end_date: string
  days_until: number
  duration_days: number
  type: string
  status: string
  location: string | null
  profiles: string[]
  is_active: boolean
  budget?: number | null
  cost?: number | null
  packing?: PackingSummary | null
}

export interface ProfileSummary {
  id: string
  name: string
  slug: string
  color: string
  state_code: string
  is_active_for_year: boolean
  is_on_vacation: boolean
  current_trip_title: string | null
  current_trip_start: string | null
  current_trip_end: string | null
  current_trip_days_remaining: number | null
  next_trip_title: string | null
  next_trip_start: string | null
  next_trip_end: string | null
  next_trip_days_until: number | null
  next_trip_duration_days: number | null
  next_trip_status: string | null
  next_trip_location: string | null
  next_vacation_day_date: string | null
  next_vacation_day_days_until: number | null
  next_vacation_day_source: "trip" | "entry" | null
  next_vacation_day_is_half: boolean | null
  next_trip_budget?: number | null
  next_trip_cost?: number | null
  next_trip_packing?: ProfilePackingSummary | null
  next_packing_list?: ProfileNextPackingListSummary | null
  leave_total: number
  leave_effective_total: number
  leave_taken: number
  leave_planned_future: number
  leave_taken_or_planned: number
  leave_remaining: number
  carryover_total: number
  carryover_at_risk: number
  carryover_expired: number
  carryover_expiry_date: string | null
  carryover_days_until_expiry: number | null
  carryover_warning_active: boolean
  next_holiday_name: string | null
  next_holiday_date: string | null
  next_holiday_days_until: number | null
  holiday_efficiency_extra_days: number
  holiday_efficiency_multiplier: number
  best_holiday_block: HolidayBlockSummary | null
  sick_days?: number
  work_days_possible?: number
  work_days_net?: number
  absence_ratio_percent?: number
  bridge_days_used?: number
  mobile_days?: number
  next_school_vacation?: SchoolVacationSummary | null
}

export interface ApiSummaryResponse {
  api_version: "1"
  year: number
  today: string
  timezone: string
  updated_at: string
  is_on_vacation: boolean
  current_trip_title: string | null
  current_trip_start: string | null
  current_trip_end: string | null
  current_trip_days_remaining: number | null
  current_trip_profiles: string[]
  next_trip_title: string | null
  next_trip_start: string | null
  next_trip_end: string | null
  next_trip_days_until: number | null
  next_trip_duration_days: number | null
  next_trip_status: string | null
  next_trip_location: string | null
  next_trip_profiles: string[]
  next_vacation_day_date: string | null
  next_vacation_day_days_until: number | null
  next_vacation_day_source: "trip" | "entry" | null
  next_vacation_day_is_half: boolean | null
  next_vacation_day_profiles: string[]
  next_trip_budget?: number | null
  next_trip_cost?: number | null
  next_trip_packing?: PackingSummary | null
  next_packing_list?: NextPackingListSummary | null
  leave_total: number
  leave_effective_total: number
  leave_taken: number
  leave_planned_future: number
  leave_taken_or_planned: number
  leave_remaining: number
  carryover_total: number
  carryover_at_risk: number
  carryover_expired: number
  carryover_expiry_date: string | null
  carryover_days_until_expiry: number | null
  carryover_warning_active: boolean
  next_holiday_name: string | null
  next_holiday_date: string | null
  next_holiday_days_until: number | null
  holiday_efficiency_extra_days: number
  holiday_efficiency_multiplier: number
  profile_count: number
  profiles: ProfileSummary[]
  by_profile: Record<string, ProfileSummary>
  upcoming_trips?: TripSummaryItem[]
  next_school_vacation?: SchoolVacationSummary | null
  sick_days?: number
}

export function round2(n: number): number {
  const rounded = Math.round((n + Number.EPSILON) * 100) / 100
  return rounded === 0 ? 0 : rounded
}

function parseIsoUtc(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number)
  return Date.UTC(y, m - 1, d)
}

function formatUtcDate(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, "0")
  const d = String(date.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function daysBetween(fromDateStr: string, toDateStr: string): number {
  return Math.round((parseIsoUtc(toDateStr) - parseIsoUtc(fromDateStr)) / 86_400_000)
}

export function getTodayInTimeZone(
  requestedTimeZone?: string,
  now: Date = new Date()
): { today: string; currentYear: number; timeZone: string } {
  let timeZone = requestedTimeZone?.trim() || process.env.TZ?.trim() || DEFAULT_TIME_ZONE
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone })
  } catch {
    timeZone = DEFAULT_TIME_ZONE
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now)

  const year = parts.find(p => p.type === "year")?.value ?? String(now.getUTCFullYear())
  const month = parts.find(p => p.type === "month")?.value ?? String(now.getUTCMonth() + 1).padStart(2, "0")
  const day = parts.find(p => p.type === "day")?.value ?? String(now.getUTCDate()).padStart(2, "0")

  return {
    today: `${year}-${month}-${day}`,
    currentYear: parseInt(year, 10),
    timeZone,
  }
}

export function slugifyProfileName(name: string): string {
  const transliterated = name
    .replace(/ä/g, "ae")
    .replace(/Ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/Ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/Ü/g, "ue")
    .replace(/ß/g, "ss")

  const slug = transliterated
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")

  return slug || "profile"
}

export function buildUniqueProfileSlugs(profiles: Profile[]): Map<string, string> {
  const slugMap = new Map<string, string>()
  const used = new Set<string>()

  for (const profile of profiles) {
    if (profile.id === "ALLE_FERIEN") continue
    const base = slugifyProfileName(profile.name)
    let candidate = base
    let counter = 2
    while (used.has(candidate)) {
      candidate = `${base}_${counter}`
      counter++
    }
    used.add(candidate)
    slugMap.set(profile.id, candidate)
  }

  return slugMap
}

export function filterProfiles(
  profiles: Profile[],
  slugMap: Map<string, string>,
  rawFilter?: string | null
): Profile[] {
  const realProfiles = profiles.filter(p => p.id !== "ALLE_FERIEN")
  if (!rawFilter || !rawFilter.trim()) {
    return realProfiles
  }

  const tokens = rawFilter
    .split(",")
    .map(t => t.trim())
    .filter(Boolean)

  if (tokens.length === 0) {
    return realProfiles
  }

  return realProfiles.filter(profile => {
    const slug = slugMap.get(profile.id) ?? slugifyProfileName(profile.name)
    const nameLower = profile.name.toLowerCase()
    return tokens.some(token => {
      const tokenLower = token.toLowerCase()
      return (
        profile.id === token ||
        slug === tokenLower ||
        slug === slugifyProfileName(token) ||
        nameLower === tokenLower
      )
    })
  })
}

export function formatTripLocation(trip: Pick<Trip, "location" | "country">): string | null {
  const loc = trip.location?.trim() || ""
  const country = trip.country?.trim() || ""
  if (loc && country) {
    return loc.toLowerCase().includes(country.toLowerCase()) ? loc : `${loc}, ${country}`
  }
  return loc || country || null
}

function getTripDurationDays(trip: Pick<Trip, "duration" | "isHalfDay">): number {
  return trip.isHalfDay ? round2(trip.duration * 0.5) : trip.duration
}

function parseWorkingDays(workingDays?: string | null): number[] {
  if (!workingDays) return [1, 2, 3, 4, 5]
  const parsed = workingDays
    .split(",")
    .map(Number)
    .filter(n => Number.isInteger(n) && n >= 1 && n <= 7)
  return parsed.length > 0 ? parsed : [1, 2, 3, 4, 5]
}

function compareTrips(a: Trip, b: Trip): number {
  return a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate)
}

function findNextHoliday(
  holidays: Record<string, string>,
  today: string
): { name: string; date: string; days_until: number } | null {
  const next = Object.entries(holidays)
    .filter(([date]) => date >= today)
    .sort(([a], [b]) => a.localeCompare(b))[0]

  if (!next) return null
  return {
    name: next[1],
    date: next[0],
    days_until: daysBetween(today, next[0]),
  }
}

function findNextSchoolVacation(
  vacations: SchoolVacationItem[],
  today: string,
  fallbackStateCode: string
): SchoolVacationSummary | null {
  const next = [...vacations]
    .filter(v => v.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end))[0]

  if (!next) return null
  return {
    name: next.name,
    start_date: next.start,
    end_date: next.end,
    days_until: Math.max(0, daysBetween(today, next.start)),
    is_active: next.start <= today && next.end >= today,
    state_code: next.stateCode ?? fallbackStateCode,
  }
}

function calculateOptionalYearStats(
  year: number,
  profile: Profile,
  entries: CalendarEntry[],
  trips: Trip[],
  holidays: Record<string, string>
) {
  const workingDaysArr = parseWorkingDays(profile.workingDays)
  const profileEntries = entries.filter(e => e.profileId === profile.id && e.date.startsWith(String(year)))
  const entriesByDate = new Map<string, CalendarEntry>()
  for (const entry of profileEntries) {
    entriesByDate.set(entry.date, entry)
  }

  const profileTrips = trips.filter(
    t =>
      t.profiles.some(p => p.id === profile.id) &&
      LEAVE_ACCOUNTING_STATUSES.includes(t.status) &&
      tripOverlapsYear(t, year)
  )

  let workDaysPossible = 0
  let vacationDays = 0
  let sickDays = 0
  let sabbaticalDays = 0
  let specialLeaveDays = 0
  let mobileDays = 0

  const yearStart = new Date(Date.UTC(year, 0, 1))
  const yearEnd = new Date(Date.UTC(year, 11, 31))

  for (let d = new Date(yearStart); d <= yearEnd; d.setUTCDate(d.getUTCDate() + 1)) {
    const dateStr = formatUtcDate(d)
    const dow = d.getUTCDay() === 0 ? 7 : d.getUTCDay()
    const isWorkingDay = workingDaysArr.includes(dow)
    const isHoliday = Boolean(holidays[dateStr])

    if (!isWorkingDay || isHoliday) continue
    workDaysPossible++

    let manualSick = 0
    let manualVacation = 0
    let manualSpecial = 0
    let manualMobile = 0

    const entry = entriesByDate.get(dateStr)
    if (entry) {
      for (const part of entry.type.split(",")) {
        if (part === "K") manualSick += 1
        else if (part === "3") manualSick += 0.5
        else if (part === "U") manualVacation += 1
        else if (part === "2") manualVacation += 0.5
        else if (part === "S") manualSpecial += 1
        else if (part === "6") manualSpecial += 0.5
        else if (part === "M") manualMobile += 1
        else if (part === "5") manualMobile += 0.5
      }
    }

    let tripVacation = 0
    let tripSabbatical = 0
    let tripSpecial = 0
    let tripMobile = 0

    const dayTrips = profileTrips.filter(t => dateStr >= t.startDate && dateStr <= t.endDate)
    for (const trip of dayTrips) {
      if (trip.type === "Sabbatical") {
        tripSabbatical = 1
      } else if (trip.type === "Sonderurlaub") {
        tripSpecial = 1
      } else if (trip.type === "Urlaub") {
        const dayCost = getTripDayVacationCost(trip, dateStr, profile, holidays, entries)
        tripVacation = Math.max(tripVacation, dayCost)
        if (trip.isHalfDay && trip.secondaryType === "M" && manualSick === 0) {
          tripMobile += 0.5
        }
      } else if (trip.type === "Mobiles Arbeiten" && manualSick === 0) {
        tripMobile += trip.isHalfDay ? 0.5 : 1
      }
    }

    sickDays += manualSick
    let remainingCap = Math.max(0, 1 - manualSick)

    const actualVacation = Math.min(remainingCap, manualVacation || tripVacation)
    vacationDays += actualVacation
    remainingCap = Math.max(0, remainingCap - actualVacation)

    const actualSabbatical = Math.min(remainingCap, tripSabbatical)
    sabbaticalDays += actualSabbatical
    remainingCap = Math.max(0, remainingCap - actualSabbatical)

    const actualSpecial = Math.min(remainingCap, manualSpecial || tripSpecial)
    specialLeaveDays += actualSpecial

    mobileDays += Math.min(1, manualMobile + tripMobile)
  }

  // UTC-safe bridge days count
  const vacationDates = new Set<string>()
  for (const entry of profileEntries) {
    if (entry.type.split(",").some(part => part === "U" || part === "2")) {
      vacationDates.add(entry.date)
    }
  }
  for (const trip of profileTrips) {
    if (!BRIDGE_DAY_TRIP_TYPES.includes(trip.type)) continue
    const start = new Date(parseIsoUtc(trip.startDate))
    const end = new Date(parseIsoUtc(trip.endDate))
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      if (d.getUTCFullYear() !== year) continue
      vacationDates.add(formatUtcDate(d))
    }
  }

  let bridgeDaysUsed = 0
  for (const dateStr of vacationDates) {
    const ms = parseIsoUtc(dateStr)
    const d = new Date(ms)
    const dow = d.getUTCDay() === 0 ? 7 : d.getUTCDay()
    if (!workingDaysArr.includes(dow)) continue

    const dPrev = new Date(ms - 86_400_000)
    const dNext = new Date(ms + 86_400_000)
    const prevDow = dPrev.getUTCDay() === 0 ? 7 : dPrev.getUTCDay()
    const nextDow = dNext.getUTCDay() === 0 ? 7 : dNext.getUTCDay()

    const prevIsWeekend = !workingDaysArr.includes(prevDow)
    const nextIsWeekend = !workingDaysArr.includes(nextDow)
    const prevIsHoliday = Boolean(holidays[formatUtcDate(dPrev)])
    const nextIsHoliday = Boolean(holidays[formatUtcDate(dNext)])

    if ((prevIsHoliday && nextIsWeekend) || (prevIsWeekend && nextIsHoliday)) {
      bridgeDaysUsed++
    }
  }

  const totalMissed = vacationDays + sickDays + sabbaticalDays + specialLeaveDays
  const workDaysNet = Math.max(0, workDaysPossible - totalMissed)
  const absenceRatioPercent = workDaysPossible > 0 ? round2((totalMissed / workDaysPossible) * 100) : 0

  return {
    work_days_possible: workDaysPossible,
    work_days_net: round2(workDaysNet),
    absence_ratio_percent: absenceRatioPercent,
    bridge_days_used: bridgeDaysUsed,
    mobile_days: round2(mobileDays),
  }
}

function emptyPersonalPackingStats(): PersonalPackingStats {
  return {
    my_total_items: 0,
    my_packed_items: 0,
    my_remaining_items: 0,
    my_percent: 0,
    my_needs_purchase: 0,
    my_purchase_items: [],
  }
}

function normalizePackingSummary(input: PackingSummaryInput): PackingSummary {
  return {
    id: input.id,
    title: input.title,
    total_items: input.total_items,
    packed_items: input.packed_items,
    remaining_items: input.remaining_items ?? Math.max(0, input.total_items - input.packed_items),
    percent: input.percent,
    needs_purchase: input.needs_purchase,
    unassigned_shared: input.unassigned_shared,
    purchase_items: input.purchase_items ? [...input.purchase_items] : [],
  }
}

function collectPurchaseItemTitles(items: RawPackingItemInput[]): string[] {
  return items
    .filter(item => item.needsPurchase && !item.isPacked)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    .map(item => item.title.trim())
    .filter(Boolean)
    .slice(0, MAX_API_PURCHASE_ITEMS)
}

function buildPersonalPackingStats(items: RawPackingItemInput[]): PersonalPackingStats {
  const stats = calculatePackingStats(items)
  return {
    my_total_items: stats.total,
    my_packed_items: stats.packed,
    my_remaining_items: Math.max(0, stats.total - stats.packed),
    my_percent: stats.percent,
    my_needs_purchase: stats.needsPurchase,
    my_purchase_items: collectPurchaseItemTitles(items),
  }
}

export function buildPackingApiData(
  packingLists: RawPackingListInput[],
  today: string,
  selectedProfileIds: Set<string>
): PackingApiData {
  const packingByTripId: Record<string, PackingSummary> = {}
  const packingByTripIdAndProfile: Record<string, Record<string, PersonalPackingStats>> = {}

  interface UpcomingPackingCandidate {
    sortStart: string
    sortEnd: string
    summary: NextPackingListSummary
    associatedProfileIds: Set<string>
    personalByProfile: Record<string, PersonalPackingStats>
  }

  const upcomingCandidates: UpcomingPackingCandidate[] = []

  for (const pl of packingLists) {
    const overall = calculatePackingStats(pl.items)
    const packingSummary: PackingSummary = {
      id: pl.id,
      title: pl.title,
      total_items: overall.total,
      packed_items: overall.packed,
      remaining_items: Math.max(0, overall.total - overall.packed),
      percent: overall.percent,
      needs_purchase: overall.needsPurchase,
      unassigned_shared: overall.unassignedShared,
      purchase_items: collectPurchaseItemTitles(pl.items),
    }

    const participantIdsByProfileId = new Map<string, Set<string>>()
    for (const participant of pl.participants) {
      if (!participant.profileId || participant.profileId === "ALLE_FERIEN") continue
      let set = participantIdsByProfileId.get(participant.profileId)
      if (!set) {
        set = new Set<string>()
        participantIdsByProfileId.set(participant.profileId, set)
      }
      set.add(participant.id)
    }

    const personalByProfile: Record<string, PersonalPackingStats> = {}
    for (const [profileId, participantIds] of participantIdsByProfileId.entries()) {
      const assignedItems = pl.items.filter(
        item => item.assigneeId !== null && participantIds.has(item.assigneeId)
      )
      personalByProfile[profileId] = buildPersonalPackingStats(assignedItems)
    }

    if (pl.tripId) {
      packingByTripId[pl.tripId] = packingSummary
      packingByTripIdAndProfile[pl.tripId] = personalByProfile
    }

    const effectiveStart = pl.trip?.startDate ?? pl.startDate ?? null
    const effectiveEnd = pl.trip?.endDate ?? pl.endDate ?? effectiveStart
    if (!effectiveEnd || effectiveEnd < today) continue

    const associatedProfileIds = new Set<string>()
    for (const profileId of participantIdsByProfileId.keys()) {
      associatedProfileIds.add(profileId)
    }
    if (pl.trip) {
      for (const p of pl.trip.profiles) {
        if (p.id && p.id !== "ALLE_FERIEN") {
          associatedProfileIds.add(p.id)
        }
      }
    }

    const isActive = Boolean(effectiveStart && effectiveStart <= today && effectiveEnd >= today)
    const daysUntil = effectiveStart ? Math.max(0, daysBetween(today, effectiveStart)) : null

    upcomingCandidates.push({
      sortStart: effectiveStart ?? effectiveEnd,
      sortEnd: effectiveEnd,
      summary: {
        ...packingSummary,
        trip_id: pl.tripId,
        start_date: effectiveStart,
        end_date: effectiveEnd,
        days_until: daysUntil,
        is_active: isActive,
      },
      associatedProfileIds,
      personalByProfile,
    })
  }

  upcomingCandidates.sort(
    (a, b) => a.sortStart.localeCompare(b.sortStart) || a.sortEnd.localeCompare(b.sortEnd)
  )

  const topCandidate =
    upcomingCandidates.find(
      c =>
        c.associatedProfileIds.size === 0 ||
        Array.from(c.associatedProfileIds).some(id => selectedProfileIds.has(id))
    ) ?? null

  const nextPackingListByProfile: Record<string, ProfileNextPackingListSummary> = {}
  for (const profileId of selectedProfileIds) {
    const candidate = upcomingCandidates.find(c => c.associatedProfileIds.has(profileId))
    if (!candidate) continue
    const personal = candidate.personalByProfile[profileId] ?? emptyPersonalPackingStats()
    nextPackingListByProfile[profileId] = {
      ...candidate.summary,
      purchase_items: [...candidate.summary.purchase_items],
      ...personal,
      my_purchase_items: [...personal.my_purchase_items],
    }
  }

  return {
    packingByTripId,
    packingByTripIdAndProfile,
    nextPackingList: topCandidate ? topCandidate.summary : null,
    nextPackingListByProfile,
  }
}

export function findNextVacationDay(params: {
  profile: Profile
  today: string
  entries: CalendarEntry[]
  trips: Trip[]
  holidays: Record<string, string>
  tripStatuses: string[]
}): { date: string; days_until: number; source: "trip" | "entry"; is_half: boolean } | null {
  const { profile, today, entries, trips, holidays, tripStatuses } = params

  let bestEntry: { date: string; is_half: boolean } | null = null
  const entryCandidates = entries
    .filter(e => e.profileId === profile.id && e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))

  for (const entry of entryCandidates) {
    const parts = entry.type.split(",")
    const hasFull = parts.includes("U")
    const hasHalf = parts.includes("2")
    if (!hasFull && !hasHalf) continue
    if (!isVacationCostingDay(entry.date, profile, holidays)) continue
    bestEntry = { date: entry.date, is_half: !hasFull && hasHalf }
    break
  }

  let bestTrip: { date: string; is_half: boolean } | null = null
  const tripCandidates = trips
    .filter(
      t =>
        t.profiles.some(p => p.id === profile.id) &&
        tripStatuses.includes(t.status) &&
        t.type === "Urlaub" &&
        t.endDate >= today
    )
    .sort(compareTrips)

  for (const trip of tripCandidates) {
    if (bestTrip && trip.startDate > bestTrip.date) break
    const scanStart = trip.startDate >= today ? trip.startDate : today
    const start = new Date(parseIsoUtc(scanStart))
    const end = new Date(parseIsoUtc(trip.endDate))
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      const dateStr = formatUtcDate(d)
      if (bestTrip && dateStr >= bestTrip.date) break
      const dayCost = getTripDayVacationCost(trip, dateStr, profile, holidays, entries)
      if (dayCost > 0) {
        bestTrip = { date: dateStr, is_half: dayCost === 0.5 }
        break
      }
    }
  }

  if (!bestEntry && !bestTrip) return null

  if (bestEntry && bestTrip) {
    if (bestEntry.date === bestTrip.date) {
      return {
        date: bestTrip.date,
        days_until: daysBetween(today, bestTrip.date),
        source: "trip",
        is_half: bestEntry.is_half && bestTrip.is_half,
      }
    }
    const chosen =
      bestEntry.date < bestTrip.date
        ? { ...bestEntry, source: "entry" as const }
        : { ...bestTrip, source: "trip" as const }
    return {
      date: chosen.date,
      days_until: daysBetween(today, chosen.date),
      source: chosen.source,
      is_half: chosen.is_half,
    }
  }

  const only = bestTrip
    ? { ...bestTrip, source: "trip" as const }
    : { ...(bestEntry as { date: string; is_half: boolean }), source: "entry" as const }
  return {
    date: only.date,
    days_until: daysBetween(today, only.date),
    source: only.source,
    is_half: only.is_half,
  }
}

export interface CalculateProfileSummaryParams {
  profile: Profile
  slug: string
  year: number
  today: string
  currentYear: number
  overrides: ProfileYearOverride[]
  entries: CalendarEntry[]
  trips: Trip[]
  holidays: Record<string, string>
  schoolVacations: SchoolVacationItem[]
  packingByTripId?: Record<string, PackingSummaryInput>
  packingByTripIdAndProfile?: Record<string, Record<string, PersonalPackingStats>>
  nextPackingListByProfile?: Record<string, ProfileNextPackingListSummary>
  options: SummaryOptions
}

export function calculateProfileSummary({
  profile,
  slug,
  year,
  today,
  currentYear,
  overrides,
  entries,
  trips,
  holidays,
  schoolVacations,
  packingByTripId = {},
  packingByTripIdAndProfile = {},
  nextPackingListByProfile = {},
  options,
}: CalculateProfileSummaryParams): ProfileSummary {
  const yearStr = String(year)
  const stats = getProfileStatsForYear(profile, year, overrides, entries, trips, holidays)

  // Matching trips for dashboard countdown / active vacation
  const matchingTrips = trips
    .filter(
      t =>
        t.profiles.some(p => p.id === profile.id) &&
        options.tripStatuses.includes(t.status) &&
        options.tripTypes.includes(t.type)
    )
    .sort(compareTrips)

  const currentTrip = matchingTrips.find(t => t.startDate <= today && t.endDate >= today) ?? null
  const nextTrip = matchingTrips.find(t => t.startDate >= today) ?? null
  const nextVacationDay = findNextVacationDay({
    profile,
    today,
    entries,
    trips,
    holidays,
    tripStatuses: options.tripStatuses,
  })

  const hasManualVacationToday = entries.some(
    e =>
      e.profileId === profile.id &&
      e.date === today &&
      e.type.split(",").some(part => part === "U" || part === "2") &&
      isVacationCostingDay(today, profile, holidays)
  )

  const isOnVacation = Boolean(currentTrip) || hasManualVacationToday
  const nextHoliday = findNextHoliday(holidays, today)

  let leaveTotal = 0
  let leaveEffectiveTotal = 0
  let leaveTaken = 0
  let leavePlannedFuture = 0
  let leaveTakenOrPlanned = 0
  let leaveRemaining = 0
  let carryoverTotal = 0
  let carryoverAtRisk = 0
  let carryoverExpired = 0
  let carryoverExpiryDate: string | null = null
  let carryoverDaysUntilExpiry: number | null = null
  let carryoverWarningActive = false

  if (stats) {
    const expiryDateStr = `${year}-${profile.remainingLeaveExpiryDate}`
    carryoverExpiryDate = expiryDateStr
    carryoverDaysUntilExpiry = daysBetween(today, expiryDateStr)

    let usedPastOrToday = 0
    let plannedFuture = 0
    let usedBeforeExpiry = 0

    // 1. Manual entries in target year
    for (const entry of entries) {
      if (entry.profileId !== profile.id || !entry.date.startsWith(yearStr)) continue
      if (!isVacationCostingDay(entry.date, profile, holidays)) continue

      let dayCost = 0
      for (const part of entry.type.split(",")) {
        if (part === "U") dayCost += 1
        else if (part === "2") dayCost += 0.5
      }
      if (dayCost <= 0) continue

      if (entry.date <= today) usedPastOrToday += dayCost
      else plannedFuture += dayCost

      if (entry.date <= expiryDateStr) usedBeforeExpiry += dayCost
    }

    // 2. Vacation trips overlapping target year
    const accountingTrips = trips.filter(
      t =>
        t.profiles.some(p => p.id === profile.id) &&
        LEAVE_ACCOUNTING_STATUSES.includes(t.status) &&
        t.type === "Urlaub" &&
        tripOverlapsYear(t, year)
    )

    for (const trip of accountingTrips) {
      const start = new Date(parseIsoUtc(trip.startDate))
      const end = new Date(parseIsoUtc(trip.endDate))
      for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
        if (d.getUTCFullYear() !== year) continue
        const dateStr = formatUtcDate(d)
        const dayCost = getTripDayVacationCost(trip, dateStr, profile, holidays, entries)
        if (dayCost <= 0) continue

        if (dateStr <= today) usedPastOrToday += dayCost
        else plannedFuture += dayCost

        if (dateStr <= expiryDateStr) usedBeforeExpiry += dayCost
      }
    }

    const usedTotal = usedPastOrToday + plannedFuture
    carryoverTotal = round2(stats.remainingLeave)
    const unusedCarryover = round2(Math.max(0, carryoverTotal - usedBeforeExpiry))

    if (today <= expiryDateStr) {
      carryoverAtRisk = unusedCarryover
      carryoverExpired = 0
      carryoverWarningActive =
        carryoverAtRisk > 0 &&
        (options.expiryWarningDays === null
          ? year === currentYear
          : carryoverDaysUntilExpiry <= options.expiryWarningDays)
    } else {
      carryoverAtRisk = 0
      carryoverExpired = unusedCarryover
      carryoverWarningActive = false
    }

    leaveTotal = round2(stats.totalAvailable)
    leaveEffectiveTotal = round2(stats.totalAvailable - carryoverExpired)
    leaveTaken = round2(usedPastOrToday)
    leavePlannedFuture = round2(plannedFuture)
    leaveTakenOrPlanned = round2(usedTotal)
    leaveRemaining = round2(leaveEffectiveTotal - usedTotal)
  }

  const eff = calculateHolidayEfficiency(year, profile, entries, trips, holidays)
  const bestHolidayBlock: HolidayBlockSummary | null = eff.bestBlock
    ? {
        start_date: eff.bestBlock.startDate,
        end_date: eff.bestBlock.endDate,
        total_free_days: eff.bestBlock.totalFreeDays,
        used_vacation_days: round2(eff.bestBlock.usedVacationDays),
        multiplier: round2(eff.bestBlock.multiplier),
        holidays: eff.bestBlock.holidaysIncluded,
      }
    : null

  const summary: ProfileSummary = {
    id: profile.id,
    name: profile.name,
    slug,
    color: profile.color,
    state_code: profile.stateCode,
    is_active_for_year: stats !== null,
    is_on_vacation: isOnVacation,
    current_trip_title: currentTrip?.title ?? null,
    current_trip_start: currentTrip?.startDate ?? null,
    current_trip_end: currentTrip?.endDate ?? null,
    current_trip_days_remaining: currentTrip ? daysBetween(today, currentTrip.endDate) : null,
    next_trip_title: nextTrip?.title ?? null,
    next_trip_start: nextTrip?.startDate ?? null,
    next_trip_end: nextTrip?.endDate ?? null,
    next_trip_days_until: nextTrip ? daysBetween(today, nextTrip.startDate) : null,
    next_trip_duration_days: nextTrip ? getTripDurationDays(nextTrip) : null,
    next_trip_status: nextTrip?.status ?? null,
    next_trip_location: nextTrip ? formatTripLocation(nextTrip) : null,
    next_vacation_day_date: nextVacationDay?.date ?? null,
    next_vacation_day_days_until: nextVacationDay?.days_until ?? null,
    next_vacation_day_source: nextVacationDay?.source ?? null,
    next_vacation_day_is_half: nextVacationDay?.is_half ?? null,
    leave_total: leaveTotal,
    leave_effective_total: leaveEffectiveTotal,
    leave_taken: leaveTaken,
    leave_planned_future: leavePlannedFuture,
    leave_taken_or_planned: leaveTakenOrPlanned,
    leave_remaining: leaveRemaining,
    carryover_total: carryoverTotal,
    carryover_at_risk: carryoverAtRisk,
    carryover_expired: carryoverExpired,
    carryover_expiry_date: carryoverExpiryDate,
    carryover_days_until_expiry: carryoverDaysUntilExpiry,
    carryover_warning_active: carryoverWarningActive,
    next_holiday_name: nextHoliday?.name ?? null,
    next_holiday_date: nextHoliday?.date ?? null,
    next_holiday_days_until: nextHoliday?.days_until ?? null,
    holiday_efficiency_extra_days: round2(eff.totalExtraDays),
    holiday_efficiency_multiplier: round2(eff.averageMultiplier),
    best_holiday_block: bestHolidayBlock,
  }

  if (options.include.has("costs")) {
    summary.next_trip_budget = nextTrip?.budget ?? null
    summary.next_trip_cost = nextTrip?.cost ?? null
  }

  if (options.include.has("packing")) {
    const rawTripPacking = nextTrip ? packingByTripId[nextTrip.id] : undefined
    if (nextTrip && rawTripPacking) {
      const normalized = normalizePackingSummary(rawTripPacking)
      const personal = packingByTripIdAndProfile[nextTrip.id]?.[profile.id] ?? emptyPersonalPackingStats()
      summary.next_trip_packing = {
        ...normalized,
        ...personal,
        my_purchase_items: [...personal.my_purchase_items],
      }
    } else {
      summary.next_trip_packing = null
    }
    summary.next_packing_list = nextPackingListByProfile[profile.id] ?? null
  }

  if (options.include.has("sick")) {
    let sickDays = 0
    for (const entry of entries) {
      if (entry.profileId !== profile.id || !entry.date.startsWith(yearStr)) continue
      for (const part of entry.type.split(",")) {
        if (part === "K") sickDays += 1
        else if (part === "3") sickDays += 0.5
      }
    }
    summary.sick_days = round2(sickDays)
  }

  if (options.include.has("stats")) {
    const optionalStats = calculateOptionalYearStats(year, profile, entries, trips, holidays)
    summary.work_days_possible = optionalStats.work_days_possible
    summary.work_days_net = optionalStats.work_days_net
    summary.absence_ratio_percent = optionalStats.absence_ratio_percent
    summary.bridge_days_used = optionalStats.bridge_days_used
    summary.mobile_days = optionalStats.mobile_days
  }

  if (options.include.has("vacations")) {
    summary.next_school_vacation = findNextSchoolVacation(schoolVacations, today, profile.stateCode)
  }

  return summary
}

export interface BuildApiSummaryParams {
  profiles: Profile[]
  slugMap?: Map<string, string>
  year: number
  today: string
  currentYear: number
  timeZone: string
  now?: Date
  overrides: ProfileYearOverride[]
  entries: CalendarEntry[]
  trips: Trip[]
  holidaysByState: Record<string, Record<string, string>>
  schoolVacationsByState?: Record<string, SchoolVacationItem[]>
  packingByTripId?: Record<string, PackingSummaryInput>
  packingByTripIdAndProfile?: Record<string, Record<string, PersonalPackingStats>>
  nextPackingList?: NextPackingListSummary | null
  nextPackingListByProfile?: Record<string, ProfileNextPackingListSummary>
  options: SummaryOptions
}

export function buildApiSummary({
  profiles,
  slugMap,
  year,
  today,
  currentYear,
  timeZone,
  now = new Date(),
  overrides,
  entries,
  trips,
  holidaysByState,
  schoolVacationsByState = {},
  packingByTripId = {},
  packingByTripIdAndProfile = {},
  nextPackingList = null,
  nextPackingListByProfile = {},
  options,
}: BuildApiSummaryParams): ApiSummaryResponse {
  const realProfiles = profiles.filter(p => p.id !== "ALLE_FERIEN")
  const resolvedSlugMap = slugMap ?? buildUniqueProfileSlugs(realProfiles)
  const selectedIds = new Set(realProfiles.map(p => p.id))
  const profileNameById = new Map(realProfiles.map(p => [p.id, p.name]))

  const profileSummaries: ProfileSummary[] = []
  const byProfile: Record<string, ProfileSummary> = {}

  for (const profile of realProfiles) {
    const slug = resolvedSlugMap.get(profile.id) ?? slugifyProfileName(profile.name)
    const holidays = holidaysByState[profile.stateCode] ?? {}
    const schoolVacations = schoolVacationsByState[profile.stateCode] ?? []

    const ps = calculateProfileSummary({
      profile,
      slug,
      year,
      today,
      currentYear,
      overrides,
      entries,
      trips,
      holidays,
      schoolVacations,
      packingByTripId,
      packingByTripIdAndProfile,
      nextPackingListByProfile,
      options,
    })

    profileSummaries.push(ps)
    byProfile[slug] = ps
  }

  const matchingTrips = trips
    .filter(
      t =>
        t.profiles.some(p => selectedIds.has(p.id)) &&
        options.tripStatuses.includes(t.status) &&
        options.tripTypes.includes(t.type)
    )
    .sort(compareTrips)

  const currentTrip =
    matchingTrips
      .filter(t => t.startDate <= today && t.endDate >= today)
      .sort((a, b) => a.endDate.localeCompare(b.endDate) || a.startDate.localeCompare(b.startDate))[0] ?? null

  const nextTrip = matchingTrips.find(t => t.startDate >= today) ?? null

  const getTripProfileNames = (trip: Trip | null): string[] => {
    if (!trip) return []
    return trip.profiles
      .map(p => profileNameById.get(p.id))
      .filter((name): name is string => Boolean(name))
  }

  const activeSummaries = profileSummaries.filter(p => p.is_active_for_year)

  const leaveTotal = round2(activeSummaries.reduce((sum, p) => sum + p.leave_total, 0))
  const leaveEffectiveTotal = round2(activeSummaries.reduce((sum, p) => sum + p.leave_effective_total, 0))
  const leaveTaken = round2(activeSummaries.reduce((sum, p) => sum + p.leave_taken, 0))
  const leavePlannedFuture = round2(activeSummaries.reduce((sum, p) => sum + p.leave_planned_future, 0))
  const leaveTakenOrPlanned = round2(activeSummaries.reduce((sum, p) => sum + p.leave_taken_or_planned, 0))
  const leaveRemaining = round2(activeSummaries.reduce((sum, p) => sum + p.leave_remaining, 0))

  const carryoverTotal = round2(activeSummaries.reduce((sum, p) => sum + p.carryover_total, 0))
  const carryoverAtRisk = round2(activeSummaries.reduce((sum, p) => sum + p.carryover_at_risk, 0))
  const carryoverExpired = round2(activeSummaries.reduce((sum, p) => sum + p.carryover_expired, 0))

  const carryoverDateCandidates = activeSummaries
    .filter(p => p.carryover_total > 0 && p.carryover_expiry_date)
    .map(p => p.carryover_expiry_date as string)
    .sort((a, b) => a.localeCompare(b))

  const carryoverExpiryDate =
    carryoverDateCandidates[0] ?? activeSummaries.find(p => p.carryover_expiry_date)?.carryover_expiry_date ?? null

  const carryoverDaysUntilExpiry = carryoverExpiryDate ? daysBetween(today, carryoverExpiryDate) : null
  const carryoverWarningActive = activeSummaries.some(p => p.carryover_warning_active)

  const holidayCandidates = profileSummaries
    .filter(p => p.next_holiday_date && p.next_holiday_name)
    .sort((a, b) => (a.next_holiday_date as string).localeCompare(b.next_holiday_date as string))
  const earliestHoliday = holidayCandidates[0] ?? null

  const vacationDayCandidates = profileSummaries
    .filter(p => p.next_vacation_day_date !== null)
    .sort((a, b) => (a.next_vacation_day_date as string).localeCompare(b.next_vacation_day_date as string))
  const earliestVacationDayDate = vacationDayCandidates[0]?.next_vacation_day_date ?? null
  const tiedVacationDays = earliestVacationDayDate
    ? vacationDayCandidates.filter(p => p.next_vacation_day_date === earliestVacationDayDate)
    : []
  const nextVacationDaySource: "trip" | "entry" | null =
    tiedVacationDays.length > 0
      ? tiedVacationDays.some(p => p.next_vacation_day_source === "trip")
        ? "trip"
        : "entry"
      : null
  const nextVacationDayIsHalf: boolean | null =
    tiedVacationDays.length > 0
      ? tiedVacationDays.every(p => p.next_vacation_day_is_half === true)
      : null
  const nextVacationDayProfiles = tiedVacationDays.map(p => p.name)

  const efficiencyExtraDays = round2(
    profileSummaries.reduce((sum, p) => sum + p.holiday_efficiency_extra_days, 0)
  )
  const positiveMultipliers = profileSummaries
    .map(p => p.holiday_efficiency_multiplier)
    .filter(m => m > 0)
  const efficiencyMultiplier =
    positiveMultipliers.length > 0
      ? round2(positiveMultipliers.reduce((sum, m) => sum + m, 0) / positiveMultipliers.length)
      : 0

  const response: ApiSummaryResponse = {
    api_version: "1",
    year,
    today,
    timezone: timeZone,
    updated_at: now.toISOString(),
    is_on_vacation: profileSummaries.some(p => p.is_on_vacation),
    current_trip_title: currentTrip?.title ?? null,
    current_trip_start: currentTrip?.startDate ?? null,
    current_trip_end: currentTrip?.endDate ?? null,
    current_trip_days_remaining: currentTrip ? daysBetween(today, currentTrip.endDate) : null,
    current_trip_profiles: getTripProfileNames(currentTrip),
    next_trip_title: nextTrip?.title ?? null,
    next_trip_start: nextTrip?.startDate ?? null,
    next_trip_end: nextTrip?.endDate ?? null,
    next_trip_days_until: nextTrip ? daysBetween(today, nextTrip.startDate) : null,
    next_trip_duration_days: nextTrip ? getTripDurationDays(nextTrip) : null,
    next_trip_status: nextTrip?.status ?? null,
    next_trip_location: nextTrip ? formatTripLocation(nextTrip) : null,
    next_trip_profiles: getTripProfileNames(nextTrip),
    next_vacation_day_date: earliestVacationDayDate,
    next_vacation_day_days_until: earliestVacationDayDate ? daysBetween(today, earliestVacationDayDate) : null,
    next_vacation_day_source: nextVacationDaySource,
    next_vacation_day_is_half: nextVacationDayIsHalf,
    next_vacation_day_profiles: nextVacationDayProfiles,
    leave_total: leaveTotal,
    leave_effective_total: leaveEffectiveTotal,
    leave_taken: leaveTaken,
    leave_planned_future: leavePlannedFuture,
    leave_taken_or_planned: leaveTakenOrPlanned,
    leave_remaining: leaveRemaining,
    carryover_total: carryoverTotal,
    carryover_at_risk: carryoverAtRisk,
    carryover_expired: carryoverExpired,
    carryover_expiry_date: carryoverExpiryDate,
    carryover_days_until_expiry: carryoverDaysUntilExpiry,
    carryover_warning_active: carryoverWarningActive,
    next_holiday_name: earliestHoliday?.next_holiday_name ?? null,
    next_holiday_date: earliestHoliday?.next_holiday_date ?? null,
    next_holiday_days_until: earliestHoliday?.next_holiday_days_until ?? null,
    holiday_efficiency_extra_days: efficiencyExtraDays,
    holiday_efficiency_multiplier: efficiencyMultiplier,
    profile_count: profileSummaries.length,
    profiles: profileSummaries,
    by_profile: byProfile,
  }

  if (options.include.has("costs")) {
    response.next_trip_budget = nextTrip?.budget ?? null
    response.next_trip_cost = nextTrip?.cost ?? null
  }

  if (options.include.has("packing")) {
    response.next_trip_packing =
      nextTrip && packingByTripId[nextTrip.id]
        ? normalizePackingSummary(packingByTripId[nextTrip.id])
        : null
    response.next_packing_list = nextPackingList
  }

  if (options.include.has("trips")) {
    const includeCosts = options.include.has("costs")
    const includePacking = options.include.has("packing")
    response.upcoming_trips = matchingTrips
      .filter(t => t.startDate >= today)
      .slice(0, options.limit)
      .map(t => {
        const item: TripSummaryItem = {
          id: t.id,
          title: t.title,
          start_date: t.startDate,
          end_date: t.endDate,
          days_until: daysBetween(today, t.startDate),
          duration_days: getTripDurationDays(t),
          type: t.type,
          status: t.status,
          location: formatTripLocation(t),
          profiles: getTripProfileNames(t),
          is_active: t.startDate <= today && t.endDate >= today,
        }
        if (includeCosts) {
          item.budget = t.budget ?? null
          item.cost = t.cost ?? null
        }
        if (includePacking) {
          item.packing = packingByTripId[t.id]
            ? normalizePackingSummary(packingByTripId[t.id])
            : null
        }
        return item
      })
  }

  if (options.include.has("vacations")) {
    response.next_school_vacation = profileSummaries[0]?.next_school_vacation ?? null
  }

  if (options.include.has("sick")) {
    response.sick_days = round2(profileSummaries.reduce((sum, p) => sum + (p.sick_days ?? 0), 0))
  }

  return response
}
