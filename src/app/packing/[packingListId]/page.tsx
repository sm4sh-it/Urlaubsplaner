import { Metadata } from "next"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ensureDefaultProfile } from "@/lib/ensureDefaultProfile"
import StoreHydrator from "@/components/StoreHydrator"
import PackingDetailView from "@/components/Packing/PackingDetailView"
import {
  CalendarEntry,
  EntryType,
  PackingTemplate,
  Trip,
  TripPackingList,
} from "@/types"

export const dynamic = "force-dynamic"

interface PackingDetailPageProps {
  params: Promise<{
    packingListId: string
  }>
}

export async function generateMetadata({
  params,
}: PackingDetailPageProps): Promise<Metadata> {
  const { packingListId } = await params
  const list = await prisma.tripPackingList.findUnique({
    where: { id: packingListId },
    select: { title: true },
  })

  return {
    title: list ? `${list.title} - Packliste` : "Packliste - Urlaubsplaner",
    description: "Gemeinsame Packliste verwalten, Gegenstände zuweisen und abhaken.",
  }
}

export default async function PackingDetailPage({ params }: PackingDetailPageProps) {
  const { packingListId } = await params

  const [profilesRaw, entriesRaw, overrides, tripsRaw, listRaw, templatesRaw] =
    await Promise.all([
      ensureDefaultProfile(),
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
      prisma.tripPackingList.findUnique({
        where: { id: packingListId },
        include: {
          trip: {
            include: {
              profiles: { select: { id: true } },
              budgetRel: { select: { id: true } },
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
      }),
      prisma.packingTemplate.findMany({
        include: { items: { orderBy: { order: "asc" } } },
        orderBy: { createdAt: "desc" },
      }),
    ])

  if (!listRaw) {
    notFound()
  }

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

  const packingList = {
    ...listRaw,
    trip: listRaw.trip
      ? {
          ...listRaw.trip,
          createdAt: listRaw.trip.createdAt.toISOString(),
          updatedAt: listRaw.trip.updatedAt.toISOString(),
        }
      : null,
    createdAt: listRaw.createdAt.toISOString(),
    updatedAt: listRaw.updatedAt.toISOString(),
    items: listRaw.items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
  } as unknown as TripPackingList

  const templates = templatesRaw.map((tpl) => ({
    ...tpl,
    createdAt: tpl.createdAt.toISOString(),
    updatedAt: tpl.updatedAt.toISOString(),
  })) as unknown as PackingTemplate[]

  return (
    <div className="print-scroll-reset flex-1 w-full h-full bg-transparent overflow-y-auto overflow-x-hidden custom-scrollbar">
      <StoreHydrator
        profiles={profilesRaw}
        entries={entries}
        overrides={overrides}
        trips={trips}
      />
      <PackingDetailView
        initialList={packingList}
        allProfiles={profilesRaw}
        allTrips={trips}
        templates={templates}
      />
    </div>
  )
}
