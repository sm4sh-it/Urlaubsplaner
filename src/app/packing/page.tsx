import { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { ensureDefaultProfile } from "@/lib/ensureDefaultProfile"
import StoreHydrator from "@/components/StoreHydrator"
import PackingListOverview from "@/components/Packing/PackingListOverview"
import {
  CalendarEntry,
  EntryType,
  PackingTemplate,
  Trip,
  TripPackingList,
} from "@/types"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Packlisten - Urlaubsplaner",
  description: "Modulare Packlisten, Mengen-Vorschläge und gemeinsame Aufgabenverteilung für Urlaube.",
}

interface PackingPageProps {
  searchParams: Promise<{
    newForTrip?: string
  }>
}

export default async function PackingPage({ searchParams }: PackingPageProps) {
  const { newForTrip } = await searchParams
  const profilesRaw = await ensureDefaultProfile()

  const [entriesRaw, overrides, tripsRaw, packingListsRaw, templatesRaw] = await Promise.all([
    prisma.entry.findMany(),
    prisma.profileYearOverride.findMany(),
    prisma.trip.findMany({
      include: {
        profiles: true,
        budgetRel: { select: { id: true } },
        packingList: { select: { id: true } },
      },
      orderBy: { startDate: "asc" },
    }),
    prisma.tripPackingList.findMany({
      include: {
        trip: {
          select: {
            id: true,
            title: true,
            startDate: true,
            endDate: true,
            duration: true,
            type: true,
            status: true,
            travelType: true,
            transport: true,
            startDayType: true,
            endDayType: true,
            secondaryType: true,
            externalParticipants: true,
            profiles: { select: { id: true } },
          },
        },
        participants: {
          include: { profile: true },
        },
        categories: {
          orderBy: { order: "asc" },
        },
        items: {
          include: { assignee: true },
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.packingTemplate.findMany({
      include: { items: { orderBy: { order: "asc" } } },
      orderBy: { createdAt: "desc" },
    }),
  ])

  const entries: CalendarEntry[] = entriesRaw.map((e) => ({
    id: e.id,
    date: e.date,
    type: e.type as EntryType,
    profileId: e.profileId,
  }))

  const trips: Trip[] = tripsRaw.map((t) => ({
    ...t,
    type: t.type as Trip["type"],
    status: t.status as Trip["status"],
    profiles: t.profiles.map((p) => ({ id: p.id })),
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }))

  const packingLists = packingListsRaw.map((list) => ({
    ...list,
    createdAt: list.createdAt.toISOString(),
    updatedAt: list.updatedAt.toISOString(),
    items: list.items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
  })) as unknown as TripPackingList[]

  const templates = templatesRaw.map((tpl) => ({
    ...tpl,
    createdAt: tpl.createdAt.toISOString(),
    updatedAt: tpl.updatedAt.toISOString(),
  })) as unknown as PackingTemplate[]

  const currentYear = new Date().getFullYear()

  return (
    <div className="flex-1 w-full h-full bg-transparent overflow-y-auto overflow-x-hidden custom-scrollbar">
      <StoreHydrator
        profiles={profilesRaw}
        entries={entries}
        overrides={overrides}
        trips={trips}
      />
      <PackingListOverview
        packingLists={packingLists}
        trips={trips}
        profiles={profilesRaw}
        templates={templates}
        initialYear={currentYear}
        initialNewForTripId={newForTrip}
      />
    </div>
  )
}
