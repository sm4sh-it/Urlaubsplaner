import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { ensureDefaultProfile } from "@/lib/ensureDefaultProfile"
import StoreHydrator from "@/components/StoreHydrator"
import type { CalendarEntry, EntryType, Trip } from "@/types"
import HelpClient from "./HelpClient"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Hilfe & Anleitung | sm4sh's Urlaubsplaner",
  description:
    "Einrichtung, Profileinstellungen, Tastaturkürzel, Reiseplanung, Module und technische Hinweise zu sm4sh's Urlaubsplaner.",
}

export default async function HelpPage() {
  const profilesRaw = await ensureDefaultProfile()

  const [entriesRaw, overrides, tripsRaw] = await Promise.all([
    prisma.entry.findMany(),
    prisma.profileYearOverride.findMany(),
    prisma.trip.findMany({
      include: { profiles: { select: { id: true } } },
      orderBy: { startDate: "desc" },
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
    profiles: t.profiles.map((p) => ({ id: p.id })),
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  })) as Trip[]

  return (
    <>
      <StoreHydrator
        profiles={profilesRaw}
        entries={entries}
        overrides={overrides}
        trips={trips}
      />
      <HelpClient />
    </>
  )
}
