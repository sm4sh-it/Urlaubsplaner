"use client"

import React, { useState, useMemo, useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Plus,
  Search,
  Luggage,
  Calendar,
  Plane,
  ArrowRight,
  Copy,
  Edit2,
  Trash2,
  AlertCircle,
  ShoppingBag,
  Layers,
  RotateCcw,
  ChevronDown,
} from "lucide-react"
import {
  PackingTemplate,
  Profile,
  ResolvedPackingModule,
  Trip,
  TripPackingList,
} from "@/types"
import { resolvePackingModules } from "@/lib/packingPresets"
import { calculatePackingStats } from "@/lib/packingUtils"
import {
  deletePackingList,
  deletePackingTemplate,
  duplicatePackingList,
  resetSystemPackingModule,
} from "@/app/actions/packingActions"
import AvatarGroup from "@/components/ui/AvatarGroup"
import EmptyState from "@/components/ui/EmptyState"
import CreatePackingListModal from "./CreatePackingListModal"
import PackingTemplateModal from "./PackingTemplateModal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useStore } from "@/store/useStore"

interface PackingListOverviewProps {
  packingLists: TripPackingList[]
  trips: Trip[]
  profiles: Profile[]
  templates: PackingTemplate[]
  initialYear: number
  initialNewForTripId?: string
}

export default function PackingListOverview({
  packingLists: initialLists,
  trips,
  profiles,
  templates: initialTemplates,
  initialYear,
  initialNewForTripId,
}: PackingListOverviewProps) {
  const router = useRouter()
  const [lists, setLists] = useState<TripPackingList[]>(initialLists)
  const [templates, setTemplates] = useState<PackingTemplate[]>(initialTemplates)
  const [activeView, setActiveView] = useState<"lists" | "templates">("lists")
  const [searchTerm, setSearchTerm] = useState("")
  const [yearFilter, setYearFilter] = useState<string>("all")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
  const [moduleToEdit, setModuleToEdit] = useState<ResolvedPackingModule | null>(null)
  const [listToEdit, setListToEdit] = useState<TripPackingList | null>(null)
  const [preselectedTripId, setPreselectedTripId] = useState<string | undefined>(undefined)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [confirmState, setConfirmState] = useState<{
    type: "list" | "template" | "reset-system"
    id: string
    name: string
  } | null>(null)

  useEffect(() => {
    setLists(initialLists)
  }, [initialLists])

  useEffect(() => {
    setTemplates(initialTemplates)
  }, [initialTemplates])

  const handledInitialTripRef = useRef<string | null>(null)

  useEffect(() => {
    if (
      !initialNewForTripId ||
      handledInitialTripRef.current === initialNewForTripId
    ) {
      return
    }
    if (!trips.some((t) => t.id === initialNewForTripId)) return
    handledInitialTripRef.current = initialNewForTripId
    const existing = initialLists.find((l) => l.tripId === initialNewForTripId)
    if (existing) {
      router.replace(`/packing/${existing.id}`, { scroll: false })
      return
    }
    setListToEdit(null)
    setPreselectedTripId(initialNewForTripId)
    setIsCreateModalOpen(true)
    router.replace("/packing", { scroll: false })
  }, [initialNewForTripId, trips, initialLists, router])

  const availableYears = useMemo(() => {
    const years = new Set<number>()
    lists.forEach((l) => {
      const dateStr = l.startDate || l.trip?.startDate
      if (dateStr) {
        const y = parseInt(dateStr.slice(0, 4), 10)
        if (!isNaN(y)) years.add(y)
      } else {
        years.add(new Date(l.createdAt).getFullYear())
      }
    })
    years.add(initialYear)
    return Array.from(years).sort((a, b) => b - a)
  }, [lists, initialYear])

  const filteredLists = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return lists
      .filter((l) => {
        const matchesSearch =
          !q ||
          l.title.toLowerCase().includes(q) ||
          (l.trip?.title ?? "").toLowerCase().includes(q) ||
          (l.travelType ?? "").toLowerCase().includes(q) ||
          l.participants.some((p) => p.name.toLowerCase().includes(q))

        if (!matchesSearch) return false
        if (yearFilter === "all") return true

        const dateStr = l.startDate || l.trip?.startDate
        const y = dateStr
          ? parseInt(dateStr.slice(0, 4), 10)
          : new Date(l.createdAt).getFullYear()
        return y.toString() === yearFilter
      })
      .sort((a, b) => {
        const dA = a.startDate || a.trip?.startDate || String(a.createdAt)
        const dB = b.startDate || b.trip?.startDate || String(b.createdAt)
        return dA.localeCompare(dB)
      })
  }, [lists, searchTerm, yearFilter])

  const resolvedModules = useMemo(
    () => resolvePackingModules(templates),
    [templates]
  )

  const filteredModules = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    const matching = !q
      ? resolvedModules
      : resolvedModules.filter(
          (mod) =>
            mod.name.toLowerCase().includes(q) ||
            mod.description.toLowerCase().includes(q) ||
            (mod.travelType ?? "").toLowerCase().includes(q) ||
            mod.items.some((item) => item.title.toLowerCase().includes(q))
        )
    return {
      system: matching.filter((m) => m.isSystem),
      custom: matching.filter((m) => !m.isSystem),
    }
  }, [resolvedModules, searchTerm])

  const handleTemplateSaved = (saved: PackingTemplate) => {
    setTemplates((prev) => {
      const idx = prev.findIndex(
        (t) =>
          t.id === saved.id ||
          (saved.systemKey && t.systemKey === saved.systemKey)
      )
      if (idx === -1) return [saved, ...prev]
      const next = [...prev]
      next[idx] = saved
      return next
    })
    router.refresh()
  }

  const handleResetSystemModule = async (systemKey: string, label?: string) => {
    setBusyId(systemKey)
    const res = await resetSystemPackingModule(systemKey)
    setBusyId(null)
    if (res.success) {
      setTemplates((prev) => prev.filter((t) => t.systemKey !== systemKey))
      useStore.getState().addToast({
        type: "info",
        title: "Werkstandard wiederhergestellt",
        description: label
          ? `"${label}" nutzt wieder die Standard-Einträge.`
          : "Das Standard-Modul wurde zurückgesetzt.",
      })
      router.refresh()
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Zurücksetzen",
        description: res.error || "Standard-Modul konnte nicht zurückgesetzt werden.",
      })
    }
  }

  const overallStats = useMemo(() => {
    let totalItems = 0
    let packedItems = 0
    let needsPurchase = 0
    let unassignedShared = 0

    filteredLists.forEach((list) => {
      const s = calculatePackingStats(list.items)
      totalItems += s.total
      packedItems += s.packed
      needsPurchase += s.needsPurchase
      unassignedShared += s.unassignedShared
    })

    return {
      listCount: filteredLists.length,
      totalItems,
      packedItems,
      percent: totalItems > 0 ? Math.round((packedItems / totalItems) * 100) : 0,
      needsPurchase,
      unassignedShared,
    }
  }, [filteredLists])

  const handleDuplicate = async (list: TripPackingList) => {
    setBusyId(list.id)
    const res = await duplicatePackingList(list.id)
    setBusyId(null)

    if (res.success && res.data?.id) {
      useStore.getState().addToast({
        type: "success",
        title: "Packliste dupliziert",
        description: `Eine Kopie von "${list.title}" wurde ohne gesetzte Haken angelegt.`,
      })
      router.push(`/packing/${res.data.id}`)
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Duplizieren",
        description: res.error || "Die Packliste konnte nicht kopiert werden.",
      })
    }
  }

  const handleConfirmDelete = async () => {
    if (!confirmState) return
    setBusyId(confirmState.id)

    if (confirmState.type === "list") {
      const res = await deletePackingList(confirmState.id)
      setBusyId(null)
      if (res.success) {
        setLists((prev) => prev.filter((l) => l.id !== confirmState.id))
        useStore.getState().addToast({
          type: "info",
          title: "Packliste gelöscht",
          description: `"${confirmState.name}" wurde entfernt.`,
        })
        router.refresh()
      } else {
        useStore.getState().addToast({
          type: "error",
          title: "Fehler beim Löschen",
          description: res.error || "Packliste konnte nicht gelöscht werden.",
        })
      }
    } else if (confirmState.type === "reset-system") {
      await handleResetSystemModule(confirmState.id, confirmState.name)
    } else {
      const res = await deletePackingTemplate(confirmState.id)
      setBusyId(null)
      if (res.success) {
        setTemplates((prev) => prev.filter((t) => t.id !== confirmState.id))
        useStore.getState().addToast({
          type: "info",
          title: "Modul gelöscht",
          description: `"${confirmState.name}" wurde entfernt.`,
        })
        router.refresh()
      } else {
        useStore.getState().addToast({
          type: "error",
          title: "Fehler beim Löschen",
          description: res.error || "Modul konnte nicht gelöscht werden.",
        })
      }
    }

    setConfirmState(null)
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto p-4 sm:p-6 md:p-8 pt-4 sm:pt-6 md:pt-8 pb-24 md:pb-28 flex flex-col gap-4 sm:gap-6 md:gap-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-slate-200/80 dark:border-white/10">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          Packlisten
        </h1>

        <div
          className={
            activeView === "templates"
              ? "grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto"
              : "flex items-center gap-2 shrink-0 w-full sm:w-auto"
          }
        >
          {activeView === "templates" && (
            <button
              type="button"
              onClick={() => {
                setModuleToEdit(null)
                setIsTemplateModalOpen(true)
              }}
              className="btn-glass w-full sm:w-auto inline-flex items-center justify-center gap-2 font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 min-h-[44px] sm:min-h-0"
            >
              <Plus className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
              <span>Neues Modul</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setListToEdit(null)
              setPreselectedTripId(undefined)
              setIsCreateModalOpen(true)
            }}
            className="btn-glass w-full sm:w-auto inline-flex items-center justify-center gap-2 font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 min-h-[44px] sm:min-h-0"
          >
            <Plus className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
            <span>Neue Packliste</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-3 sm:p-5 shadow-sm flex flex-col justify-between min-w-0">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            Aktive Packlisten
          </span>
          <div className="mt-1 sm:mt-2 flex items-baseline gap-2">
            <span className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
              {overallStats.listCount}
            </span>
          </div>
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
            {yearFilter === "all" ? "Alle Jahre" : `im Jahr ${yearFilter}`}
          </span>
        </div>

        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-3 sm:p-5 shadow-sm flex flex-col justify-between min-w-0">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            Gesamt gepackt
          </span>
          <div className="mt-1 sm:mt-2 flex items-baseline gap-2">
            <span className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {overallStats.percent}%
            </span>
          </div>
          <span className="text-[11px] sm:text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
            {overallStats.packedItems} / {overallStats.totalItems}
            <span className="hidden sm:inline"> Gegenstände</span>
          </span>
        </div>

        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-3 sm:p-5 shadow-sm flex flex-col justify-between min-w-0">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            Noch zu besorgen
          </span>
          <div className="mt-1 sm:mt-2 flex items-baseline gap-2">
            <span className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-[#c2410c] dark:text-[#ff9f43]">
              {overallStats.needsPurchase}
            </span>
          </div>
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
            <span className="sm:hidden">Einkaufsposten</span>
            <span className="hidden sm:inline">offene Einkaufsposten</span>
          </span>
        </div>

        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-3 sm:p-5 shadow-sm flex flex-col justify-between min-w-0">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            Offene Gruppen-Items
          </span>
          <div className="mt-1 sm:mt-2 flex items-baseline gap-2">
            <span className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-[#854d0e] dark:text-[#facc15]">
              {overallStats.unassignedShared}
            </span>
          </div>
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1 truncate">
            <span className="sm:hidden">ohne Zuweisung</span>
            <span className="hidden sm:inline">noch ohne Zuweisung</span>
          </span>
        </div>
      </div>

      {/* View Switcher + Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-2xl p-2 shadow-xs">
        <div className="flex items-stretch p-1 bg-slate-100 dark:bg-white/10 rounded-xl text-xs font-semibold shrink-0">
          <button
            type="button"
            onClick={() => setActiveView("lists")}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex-1 sm:flex-initial min-h-[38px] ${
              activeView === "lists"
                ? "bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 shadow-xs font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            Packlisten <span className="font-mono tabular-nums ml-1">({lists.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView("templates")}
            className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer flex-1 sm:flex-initial min-h-[38px] ${
              activeView === "templates"
                ? "bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 shadow-xs font-bold"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            Vorlagen &amp; Module <span className="font-mono tabular-nums ml-1">({resolvedModules.length})</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 md:justify-end">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              name="packingOverviewSearch"
              aria-label={activeView === "lists" ? "Packlisten durchsuchen" : "Vorlagen durchsuchen"}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                activeView === "lists"
                  ? "Reise, Titel oder Teilnehmer suchen..."
                  : "Module oder Einträge durchsuchen..."
              }
              className="w-full pl-9 pr-4 py-2 rounded-lg text-sm border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          {activeView === "lists" && (
            <div className="relative shrink-0">
              <select
                name="packingYearFilter"
                aria-label="Nach Jahr filtern"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="w-full sm:w-auto appearance-none pl-3 pr-9 py-2 rounded-lg text-sm border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
              >
                <option value="all" className="bg-white dark:bg-[#0d141d]">
                  Alle Jahre
                </option>
                {availableYears.map((y) => (
                  <option key={y} value={y.toString()} className="bg-white dark:bg-[#0d141d]">
                    Jahr {y}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      </div>

      {/* Content Grid */}
      {activeView === "lists" ? (
        filteredLists.length === 0 ? (
          <EmptyState
            variant={searchTerm || yearFilter !== "all" ? "subwell" : "card"}
            icon={Luggage}
            title={
              lists.length === 0
                ? "Noch keine Packlisten vorhanden"
                : "Keine Packlisten gefunden"
            }
            description={
              lists.length === 0
                ? "Lege deine erste Packliste an, wähle passende Vorlagen-Module und verteile Gemeinschafts-Gegenstände auf alle Reisenden."
                : "Passe deinen Suchbegriff oder den Jahresfilter an."
            }
            actionLabel={
              lists.length === 0
                ? "Erste Packliste anlegen"
                : searchTerm || yearFilter !== "all"
                ? "Filter zurücksetzen"
                : undefined
            }
            onAction={() => {
              if (lists.length === 0) {
                setListToEdit(null)
                setPreselectedTripId(undefined)
                setIsCreateModalOpen(true)
              } else {
                setSearchTerm("")
                setYearFilter("all")
              }
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLists.map((list) => {
              const stats = calculatePackingStats(list.items)
              const dateStart = list.startDate || list.trip?.startDate
              const dateEnd = list.endDate || list.trip?.endDate

              return (
                <div
                  key={list.id}
                  className="group relative bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 hover:border-brand-500/40 rounded-xl p-5 sm:p-6 shadow-sm transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/packing/${list.id}`}
                          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 rounded-md inline-block max-w-full"
                        >
                          <h2 className="font-bold text-base text-slate-800 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                            {list.title}
                          </h2>
                        </Link>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {dateStart && (
                            <span className="flex items-center gap-1 font-mono tabular-nums">
                              <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                              {dateStart}
                              {dateEnd && dateEnd !== dateStart ? ` bis ${dateEnd}` : ""}
                            </span>
                          )}
                          {list.trip && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 font-medium">
                              <Plane className="w-3 h-3 text-brand-500" aria-hidden="true" />
                              {list.trip.title}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDuplicate(list)}
                          disabled={busyId === list.id}
                          aria-label={`${list.title} duplizieren`}
                          title="Duplizieren (ohne Haken)"
                          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                        >
                          <Copy className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setListToEdit(list)
                            setPreselectedTripId(undefined)
                            setIsCreateModalOpen(true)
                          }}
                          aria-label={`${list.title} bearbeiten`}
                          title="Bearbeiten"
                          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                        >
                          <Edit2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({ type: "list", id: list.id, name: list.title })
                          }
                          disabled={busyId === list.id}
                          aria-label={`${list.title} löschen`}
                          title="Löschen"
                          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Section (hairline, no nested box) */}
                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/10 mb-4">
                      <div className="flex justify-between items-baseline mb-2">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Packfortschritt
                        </span>
                        <span className="text-sm font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
                          {stats.packed}/{stats.total} ({stats.percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${stats.percent}%` }}
                        />
                      </div>

                      {(stats.needsPurchase > 0 || stats.unassignedShared > 0) && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {stats.needsPurchase > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#ea580c]/10 dark:bg-[#ff9f43]/15 text-[#c2410c] dark:text-[#ff9f43]">
                              <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                              <span className="font-mono tabular-nums">{stats.needsPurchase}</span> besorgen
                            </span>
                          )}
                          {stats.unassignedShared > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#eab308]/15 dark:bg-[#facc15]/15 text-[#854d0e] dark:text-[#fde047]">
                              <AlertCircle className="w-3 h-3" aria-hidden="true" />
                              <span className="font-mono tabular-nums">{stats.unassignedShared}</span> offen
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <AvatarGroup
                        profiles={list.participants.map((p) => ({
                          id: p.id,
                          name: p.name,
                          color: p.color || "#0088c2",
                        }))}
                        size="xs"
                        max={4}
                      />
                      {list.travelType && (
                        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {list.travelType}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/packing/${list.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-500 transition-colors shrink-0 py-1"
                    >
                      <span>Öffnen</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : filteredModules.system.length === 0 && filteredModules.custom.length === 0 && searchTerm.trim() ? (
        <EmptyState
          variant="subwell"
          icon={Layers}
          title="Keine Module gefunden"
          description="Passe deinen Suchbegriff an, um Standard- oder eigene Module zu finden."
          actionLabel="Suche zurücksetzen"
          onAction={() => setSearchTerm("")}
        />
      ) : (
        <div className="flex flex-col gap-8">
          {/* Standard-Module */}
          {filteredModules.system.length > 0 && (
            <section className="flex flex-col gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
                  Standard-Module
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Passe die mitgelieferten Defaults an deinen Packstil an oder stelle jederzeit den Werkstandard wieder her.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredModules.system.map((mod) => {
                  const categoryCount = new Set(mod.items.map((i) => i.category)).size
                  return (
                    <div
                      key={mod.id}
                      className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 hover:border-brand-500/40 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 truncate">
                              {mod.name}
                            </h3>
                            <span
                              className={`inline-flex items-center mt-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                mod.isCustomized
                                  ? "bg-brand-500/15 text-brand-700 dark:text-brand-300"
                                  : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400"
                              }`}
                            >
                              {mod.isCustomized ? "Angepasst" : "Standard"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {mod.isCustomized && (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    type: "reset-system",
                                    id: mod.systemKey!,
                                    name: mod.name,
                                  })
                                }
                                disabled={busyId === mod.systemKey}
                                aria-label={`Modul ${mod.name} auf Standard zurücksetzen`}
                                title="Auf Werkstandard zurücksetzen"
                                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                              >
                                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setModuleToEdit(mod)
                                setIsTemplateModalOpen(true)
                              }}
                              aria-label={`Modul ${mod.name} bearbeiten`}
                              title="Bearbeiten"
                              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                            >
                              <Edit2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        {mod.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
                            {mod.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums font-semibold text-slate-600 dark:text-slate-300">
                          {mod.items.length} Einträge
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {categoryCount} {categoryCount === 1 ? "Kategorie" : "Kategorien"}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Eigene Module */}
          <section className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
                  Eigene Module
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Zusätzliche Bausteine (z. B. Kamera, Drohne oder Hund), die du beim Anlegen frei kombinieren kannst.
                </p>
              </div>
            </div>

            {filteredModules.custom.length === 0 ? (
              <EmptyState
                variant="subwell"
                icon={Layers}
                title={
                  searchTerm.trim()
                    ? "Keine passenden eigenen Module"
                    : "Noch keine eigenen Module angelegt"
                }
                description={
                  searchTerm.trim()
                    ? "Kein eigenes Modul passt zu deinem Suchbegriff."
                    : "Erstelle ein neues Modul oder speichere eine bestehende Packliste über \"Als Vorlage\"."
                }
                actionLabel={!searchTerm.trim() ? "Eigenes Modul anlegen" : undefined}
                onAction={
                  !searchTerm.trim()
                    ? () => {
                        setModuleToEdit(null)
                        setIsTemplateModalOpen(true)
                      }
                    : undefined
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredModules.custom.map((mod) => (
                  <div
                    key={mod.id}
                    className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 hover:border-brand-500/40 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 truncate">
                          {mod.name}
                        </h3>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setModuleToEdit(mod)
                              setIsTemplateModalOpen(true)
                            }}
                            aria-label={`Modul ${mod.name} bearbeiten`}
                            title="Bearbeiten"
                            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                          >
                            <Edit2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmState({ type: "template", id: mod.id, name: mod.name })
                            }
                            aria-label={`Modul ${mod.name} löschen`}
                            title="Löschen"
                            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      {mod.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                          {mod.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums font-semibold text-slate-600 dark:text-slate-300">
                        {mod.items.length} Einträge
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {mod.travelType || "Allgemein"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <CreatePackingListModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false)
          setListToEdit(null)
          setPreselectedTripId(undefined)
        }}
        profiles={profiles}
        trips={trips}
        templates={templates}
        selectedYear={initialYear}
        listToEdit={listToEdit}
        initialTripId={preselectedTripId}
      />

      <PackingTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => {
          setIsTemplateModalOpen(false)
          setModuleToEdit(null)
        }}
        moduleToEdit={moduleToEdit}
        onSaved={handleTemplateSaved}
        onReset={async (systemKey) => {
          await handleResetSystemModule(systemKey, moduleToEdit?.name)
        }}
      />

      <ConfirmModal
        isOpen={confirmState !== null}
        title={
          confirmState?.type === "list"
            ? "Packliste löschen?"
            : confirmState?.type === "reset-system"
            ? "Standard-Modul zurücksetzen?"
            : "Eigenes Modul löschen?"
        }
        description={
          confirmState?.type === "list"
            ? `Möchtest du die Packliste "${confirmState.name}" und alle enthaltenen Gegenstände unwiderruflich löschen? Die verknüpfte Reise bleibt erhalten.`
            : confirmState?.type === "reset-system"
            ? `Möchtest du "${confirmState.name}" auf den mitgelieferten Werkstandard zurücksetzen? Alle eigenen Anpassungen werden entfernt.`
            : `Möchtest du das eigene Modul "${confirmState?.name}" wirklich löschen?`
        }
        confirmLabel={
          confirmState?.type === "reset-system" ? "Zurücksetzen" : "Endgültig löschen"
        }
        isPending={busyId !== null}
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmState(null)}
      />
    </div>
  )
}
