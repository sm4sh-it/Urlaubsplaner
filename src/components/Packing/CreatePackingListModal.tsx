"use client"

import React, { useState, useEffect, useMemo, useId } from "react"
import { useRouter } from "next/navigation"
import { X, Plus, Save, ChevronDown } from "lucide-react"
import { PackingTemplate, Profile, Trip, TripPackingList } from "@/types"
import {
  resolvePackingModules,
  suggestPresetModuleIds,
} from "@/lib/packingPresets"
import {
  calculateEffectivePackingDays,
  parseExternalParticipants,
} from "@/lib/packingUtils"
import {
  createPackingList,
  updatePackingList,
} from "@/app/actions/packingActions"
import Avatar from "@/components/ui/Avatar"
import { useStore } from "@/store/useStore"

const GUEST_COLORS = ["#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6", "#06b6d4", "#f97316"]
const TRAVEL_TYPE_OPTIONS = [
  "",
  "Strandurlaub",
  "Wanderurlaub",
  "Städtetrip",
  "Roadtrip",
  "Skiurlaub",
  "Wellness",
  "Camping",
  "Aktivurlaub",
  "Rundreise",
  "Heimatbesuch",
  "Kombi-Reise",
]
const TRANSPORT_OPTIONS = [
  "Flugzeug",
  "Mietwagen",
  "Bahn",
  "Eigenes Auto",
  "Schiff",
  "Fahrrad",
  "Bus",
]

interface CreatePackingListModalProps {
  isOpen: boolean
  onClose: () => void
  profiles: Profile[]
  trips: Trip[]
  templates: PackingTemplate[]
  selectedYear: number
  listToEdit?: TripPackingList | null
  initialTripId?: string
  onSaved?: (listId: string) => void
}

export default function CreatePackingListModal({
  isOpen,
  onClose,
  profiles,
  trips,
  templates,
  selectedYear,
  listToEdit,
  initialTripId,
  onSaved,
}: CreatePackingListModalProps) {
  const router = useRouter()
  const titleId = useId()
  const realProfiles = useMemo(
    () => profiles.filter((p) => p.id !== "ALLE_FERIEN"),
    [profiles]
  )

  const resolvedModules = useMemo(
    () => resolvePackingModules(templates),
    [templates]
  )
  const systemModules = useMemo(
    () => resolvedModules.filter((m) => m.isSystem),
    [resolvedModules]
  )
  const customModules = useMemo(
    () => resolvedModules.filter((m) => !m.isSystem),
    [resolvedModules]
  )

  const [title, setTitle] = useState("")
  const [selectedTripId, setSelectedTripId] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [travelType, setTravelType] = useState("")
  const [transportList, setTransportList] = useState<string[]>([])
  const [effectiveDays, setEffectiveDays] = useState(7)
  const [daysNote, setDaysNote] = useState<string | null>(null)
  const [presetModuleIds, setPresetModuleIds] = useState<string[]>(["basis"])
  const [selectedCustomTemplateIds, setSelectedCustomTemplateIds] = useState<string[]>([])
  const [selectedProfileIds, setSelectedProfileIds] = useState<string[]>([])
  const [guests, setGuests] = useState<{ id: string; name: string; color: string }[]>([])
  const [newGuestName, setNewGuestName] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const availableYears = useMemo(() => {
    const set = new Set<number>()
    const curr = new Date().getFullYear()
    set.add(selectedYear || curr)
    set.add(curr)
    trips.forEach((t) => {
      if (t.startDate) {
        const y = parseInt(t.startDate.slice(0, 4), 10)
        if (!isNaN(y)) set.add(y)
      }
    })
    return Array.from(set).sort((a, b) => b - a)
  }, [trips, selectedYear])

  const [filterYear, setFilterYear] = useState(selectedYear || new Date().getFullYear())

  const filteredTrips = useMemo(() => {
    return trips
      .filter((t) => {
        if (!t.startDate || !t.startDate.startsWith(filterYear.toString())) return false
        if (listToEdit && t.id === listToEdit.tripId) return true
        return !t.packingList?.id
      })
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  }, [trips, filterYear, listToEdit])

  const applyTripDefaults = (trip: Trip) => {
    setSelectedTripId(trip.id)
    setTitle(trip.title)
    setStartDate(trip.startDate)
    setEndDate(trip.endDate)
    setTravelType(trip.travelType || "")
    setTransportList(
      trip.transport
        ? trip.transport.split(",").map((s) => s.trim()).filter(Boolean)
        : []
    )

    const dayCalc = calculateEffectivePackingDays({
      startDate: trip.startDate,
      endDate: trip.endDate,
      duration: trip.duration,
      startDayType: trip.startDayType,
      endDayType: trip.endDayType,
    })
    setEffectiveDays(dayCalc.effectiveDays)
    if (dayCalc.effectiveDays !== dayCalc.calendarDays) {
      setDaysNote(
        `${dayCalc.calendarDays} Kalendertage, ${dayCalc.nights} Nächte (Randtage berücksichtigt)`
      )
    } else {
      setDaysNote(`${dayCalc.calendarDays} Kalendertage, ${dayCalc.nights} Nächte`)
    }

    setPresetModuleIds(
      suggestPresetModuleIds({
        travelType: trip.travelType,
        tripType: trip.type,
        secondaryType: trip.secondaryType,
        transport: trip.transport,
      })
    )

    const pIds = (trip.profiles || [])
      .map((p) => p.id)
      .filter((id) => id !== "ALLE_FERIEN")
    setSelectedProfileIds(pIds)

    const extNames = parseExternalParticipants(trip.externalParticipants)
    setGuests(
      extNames.map((name, idx) => ({
        id: `guest_${idx}_${name}`,
        name,
        color: GUEST_COLORS[idx % GUEST_COLORS.length],
      }))
    )

    if (trip.startDate) {
      const y = parseInt(trip.startDate.slice(0, 4), 10)
      if (!isNaN(y)) setFilterYear(y)
    }
  }

  useEffect(() => {
    if (!isOpen) return
    setError(null)
    setNewGuestName("")

    if (listToEdit) {
      setTitle(listToEdit.title)
      setSelectedTripId(listToEdit.tripId || "")
      setStartDate(listToEdit.startDate || "")
      setEndDate(listToEdit.endDate || "")
      setTravelType(listToEdit.travelType || "")
      setTransportList(
        listToEdit.transport
          ? listToEdit.transport.split(",").map((s) => s.trim()).filter(Boolean)
          : []
      )
      setDaysNote(null)
      if (listToEdit.startDate) {
        const y = parseInt(listToEdit.startDate.slice(0, 4), 10)
        if (!isNaN(y)) setFilterYear(y)
      }
      return
    }

    const preTrip = initialTripId ? trips.find((t) => t.id === initialTripId) : undefined
    if (preTrip) {
      applyTripDefaults(preTrip)
      setSelectedCustomTemplateIds([])
      return
    }

    setTitle("")
    setSelectedTripId("")
    setStartDate("")
    setEndDate("")
    setTravelType("")
    setTransportList([])
    setEffectiveDays(7)
    setDaysNote(null)
    setPresetModuleIds(["basis"])
    setSelectedCustomTemplateIds([])
    setSelectedProfileIds(realProfiles.map((p) => p.id))
    setGuests([])
    setFilterYear(selectedYear || new Date().getFullYear())
  }, [isOpen, listToEdit, initialTripId, selectedYear])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", onKeyDown, true)
    return () => window.removeEventListener("keydown", onKeyDown, true)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleTripSelect = (tripId: string) => {
    setSelectedTripId(tripId)
    if (!tripId) {
      setDaysNote(null)
      return
    }
    const trip = trips.find((t) => t.id === tripId)
    if (trip) applyTripDefaults(trip)
  }

  const recalcDaysFromDates = (s: string, e: string) => {
    if (s && e && e >= s) {
      const calc = calculateEffectivePackingDays({ startDate: s, endDate: e })
      setEffectiveDays(calc.effectiveDays)
      setDaysNote(`${calc.calendarDays} Kalendertage, ${calc.nights} Nächte`)
    }
  }

  const togglePreset = (modId: string) => {
    setPresetModuleIds((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    )
  }

  const toggleCustomModule = (tplId: string) => {
    setSelectedCustomTemplateIds((prev) =>
      prev.includes(tplId) ? prev.filter((id) => id !== tplId) : [...prev, tplId]
    )
  }

  const toggleTransport = (option: string) => {
    setTransportList((prev) =>
      prev.includes(option) ? prev.filter((t) => t !== option) : [...prev, option]
    )
  }

  const toggleProfile = (profileId: string) => {
    setSelectedProfileIds((prev) =>
      prev.includes(profileId) ? prev.filter((id) => id !== profileId) : [...prev, profileId]
    )
  }

  const handleAddGuest = () => {
    const trimmed = newGuestName.trim()
    if (!trimmed) return
    setGuests((prev) => [
      ...prev,
      {
        id: `guest_${Date.now()}_${prev.length}`,
        name: trimmed,
        color: GUEST_COLORS[prev.length % GUEST_COLORS.length],
      },
    ])
    setNewGuestName("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError("Bitte gib einen Titel für die Packliste an.")
      return
    }
    if (startDate && endDate && startDate > endDate) {
      setError("Das Startdatum darf nicht nach dem Enddatum liegen.")
      return
    }

    setIsSubmitting(true)
    setError(null)

    const transportStr = transportList.length > 0 ? transportList.join(", ") : null

    if (listToEdit) {
      const res = await updatePackingList(listToEdit.id, {
        title: title.trim(),
        tripId: selectedTripId || null,
        startDate: startDate || null,
        endDate: endDate || null,
        travelType: travelType || null,
        transport: transportStr,
      })
      setIsSubmitting(false)

      if (!res.success) {
        setError(res.error || "Packliste konnte nicht aktualisiert werden.")
        return
      }

      useStore.getState().addToast({
        type: "success",
        title: "Packliste aktualisiert",
        description: `Änderungen an "${title.trim()}" wurden gespeichert.`,
      })
      onClose()
      if (onSaved) onSaved(listToEdit.id)
      router.refresh()
      return
    }

    const participants = [
      ...selectedProfileIds
        .filter((id) => id !== "ALLE_FERIEN")
        .map((id) => {
          const p = realProfiles.find((prof) => prof.id === id)
          return {
            profileId: id,
            name: p?.name ?? "Teilnehmer",
            color: p?.color ?? "#0088c2",
          }
        }),
      ...guests.map((g) => ({
        profileId: null,
        name: g.name,
        color: g.color,
      })),
    ]

    const res = await createPackingList({
      title: title.trim(),
      tripId: selectedTripId || null,
      startDate: startDate || null,
      endDate: endDate || null,
      travelType: travelType || null,
      transport: transportStr,
      effectiveDays: Math.max(1, Math.min(365, effectiveDays || 1)),
      presetModuleIds,
      customTemplateIds: selectedCustomTemplateIds,
      participants,
    })

    setIsSubmitting(false)

    if (!res.success || !res.data?.id) {
      setError(res.error || "Packliste konnte nicht erstellt werden.")
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Erstellen",
        description: res.error || "Packliste konnte nicht erstellt werden.",
      })
      return
    }

    useStore.getState().addToast({
      type: "success",
      title: "Packliste angelegt",
      description: `"${title.trim()}" wurde mit deinen Vorlagen erstellt.`,
    })
    onClose()
    if (onSaved) {
      onSaved(res.data.id)
    } else {
      router.push(`/packing/${res.data.id}`)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center modal-backdrop bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0d141d] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
          <h2
            id={titleId}
            className="text-lg font-bold text-slate-800 dark:text-slate-100"
          >
            {listToEdit ? "Packliste bearbeiten" : "Neue Packliste anlegen"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dialog schließen"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-4 sm:p-6 flex flex-col gap-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-sm font-medium">
              {error}
            </div>
          )}

          {/* Optional Trip Link */}
          {trips.length > 0 && (
            <div>
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Mit Reise verknüpfen (Optional)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="relative">
                  <select
                    name="filterYear"
                    aria-label="Reisejahr filtern"
                    value={filterYear}
                    onChange={(e) => {
                      setFilterYear(parseInt(e.target.value, 10))
                      if (!listToEdit) setSelectedTripId("")
                    }}
                    className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-700 dark:text-slate-200 text-sm font-mono tabular-nums font-bold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                  >
                    {availableYears.map((yr) => (
                      <option key={yr} value={yr} className="bg-white dark:bg-[#0d141d]">
                        Jahr {yr}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>

                <div className="sm:col-span-2 relative">
                  <select
                    name="tripId"
                    aria-label="Reise auswählen"
                    value={selectedTripId}
                    onChange={(e) => handleTripSelect(e.target.value)}
                    className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-700 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                  >
                    <option value="" className="bg-white dark:bg-[#0d141d]">
                      Keine Verknüpfung (Eigenständig)
                    </option>
                    {filteredTrips.map((t) => (
                      <option key={t.id} value={t.id} className="bg-white dark:bg-[#0d141d]">
                        {t.title} ({t.startDate})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="packing-title"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Titel der Packliste *
            </label>
            <input
              id="packing-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z. B. Sommerurlaub Mallorca"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          {/* Dates & Travel Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="packing-start"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Startdatum
              </label>
              <input
                id="packing-start"
                type="date"
                lang="de-DE"
                value={startDate}
                onChange={(e) => {
                  const next = e.target.value
                  setStartDate(next)
                  const nextEnd = endDate && next && endDate < next ? next : endDate
                  if (nextEnd !== endDate) setEndDate(nextEnd)
                  if (!listToEdit) recalcDaysFromDates(next, nextEnd)
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <div>
              <label
                htmlFor="packing-end"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Enddatum
              </label>
              <input
                id="packing-end"
                type="date"
                lang="de-DE"
                min={startDate || undefined}
                value={endDate}
                onChange={(e) => {
                  const next = e.target.value
                  setEndDate(next)
                  if (!listToEdit) recalcDaysFromDates(startDate, next)
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <div>
              <label
                htmlFor="packing-traveltype"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Reiseart
              </label>
              <div className="relative">
                <select
                  id="packing-traveltype"
                  value={travelType}
                  onChange={(e) => setTravelType(e.target.value)}
                  className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                >
                  {TRAVEL_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-white dark:bg-[#0d141d]">
                      {opt || "Nicht festgelegt"}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Transport Multi-Select */}
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Transportmittel (für Flug-Hinweise)
            </span>
            <div className="flex flex-wrap gap-2">
              {TRANSPORT_OPTIONS.map((opt) => {
                const active = transportList.includes(opt)
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTransport(opt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? "bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300 font-bold"
                        : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/20"
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Creation-only sections: Days, Presets, Custom Modules, Participants */}
          {!listToEdit && (
            <>
              <div className="pt-4 border-t border-slate-100 dark:border-white/10">
                <label
                  htmlFor="packing-effective-days"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
                >
                  Reisetage für Mengen-Vorschlag
                </label>
                <div className="sm:max-w-xs">
                  <input
                    id="packing-effective-days"
                    type="number"
                    min={1}
                    max={365}
                    value={effectiveDays}
                    onChange={(e) =>
                      setEffectiveDays(Math.max(1, parseInt(e.target.value, 10) || 1))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm font-mono tabular-nums font-bold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {daysNote
                    ? `${daysNote}. Profil-Puffer werden addiert.`
                    : "Die persönlichen Wäsche- und Oberteile-Puffer je Profil werden addiert."}
                </p>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Vorlagen-Module kombinieren
                </span>
                <div className="flex flex-wrap gap-2">
                  {systemModules.map((mod) => {
                    const active = presetModuleIds.includes(mod.id)
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => togglePreset(mod.id)}
                        title={
                          mod.isCustomized
                            ? `${mod.description} (Angepasst)`
                            : mod.description
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? "bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300 font-bold"
                            : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/20"
                        }`}
                      >
                        <span>{mod.name}</span>
                        <span className="font-mono tabular-nums text-[11px] opacity-75">
                          ({mod.items.length})
                        </span>
                        {mod.isCustomized && (
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0"
                            aria-label="Angepasst"
                          />
                        )}
                      </button>
                    )
                  })}
                </div>

                {customModules.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/5">
                    <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Eigene Module
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {customModules.map((tpl) => {
                        const active = selectedCustomTemplateIds.includes(tpl.id)
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleCustomModule(tpl.id)}
                            title={tpl.description || tpl.name}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? "bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300 font-bold"
                                : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/20"
                            }`}
                          >
                            <span>{tpl.name}</span>
                            <span className="font-mono tabular-nums text-[11px] opacity-75">
                              ({tpl.items.length})
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/10">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Teilnehmer
                </span>
                <div className="flex flex-wrap gap-2 mb-3">
                  {realProfiles.map((prof) => {
                    const active = selectedProfileIds.includes(prof.id)
                    return (
                      <button
                        key={prof.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleProfile(prof.id)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? "bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300 font-bold"
                            : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400 opacity-70"
                        }`}
                      >
                        <Avatar name={prof.name} color={prof.color} size="xs" />
                        <span>{prof.name}</span>
                      </button>
                    )
                  })}
                </div>

                {guests.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {guests.map((g) => (
                      <span
                        key={g.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: g.color }}
                          aria-hidden="true"
                        />
                        <span>{g.name} (Gast)</span>
                        <button
                          type="button"
                          onClick={() => setGuests((prev) => prev.filter((x) => x.id !== g.id))}
                          aria-label={`Gast ${g.name} entfernen`}
                          className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    name="newGuestName"
                    aria-label="Externen Gast hinzufügen"
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleAddGuest()
                      }
                    }}
                    placeholder="Externen Gast hinzufügen (z. B. Lukas)"
                    className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddGuest}
                    className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-brand-50 dark:hover:bg-brand-500/10 text-slate-700 dark:text-slate-200 hover:text-brand-700 dark:hover:text-brand-300 text-xs font-semibold border border-slate-200/80 dark:border-white/10 transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Gast</span>
                  </button>
                </div>
              </div>
            </>
          )}

          </div>

          {/* Footer (2nd Level Modal Standard) */}
          <div className="flex items-center justify-end gap-2 p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-0 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg font-medium transition-colors cursor-pointer text-sm whitespace-nowrap"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 sm:px-5 py-2 min-h-[40px] sm:min-h-0 btn-primary-tinted font-semibold flex items-center gap-2 text-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isSubmitting
                  ? "Speichert..."
                  : listToEdit
                  ? "Speichern"
                  : "Packliste anlegen"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
