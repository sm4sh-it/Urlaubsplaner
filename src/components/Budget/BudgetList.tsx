"use client"

import React, { useState, useMemo, useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Plus,
  Search,
  DollarSign,
  Wallet,
  Calendar,
  Users,
  Plane,
  Receipt,
  ArrowRight,
  MoreVertical,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Download,
  ChevronDown,
} from "lucide-react"
import { Profile, Trip, TripBudget } from "@/types"
import { formatCurrency, formatNumber, calculateTotalExpenses } from "@/lib/budgetUtils"
import { downloadTripBudgetCsv } from "@/lib/csvExportUtils"
import { deleteTripBudget } from "@/app/actions/budgetActions"
import CreateBudgetModal from "./CreateBudgetModal"
import AvatarGroup from "@/components/ui/AvatarGroup"
import EmptyState from "@/components/ui/EmptyState"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useStore } from "@/store/useStore"

interface BudgetListProps {
  budgets: TripBudget[]
  trips: Trip[]
  profiles: Profile[]
  initialYear: number
  initialNewForTripId?: string
}

export default function BudgetList({
  budgets,
  trips,
  profiles,
  initialYear,
  initialNewForTripId,
}: BudgetListProps) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [yearFilter, setYearFilter] = useState<string>("all")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [budgetToEdit, setBudgetToEdit] = useState<TripBudget | null>(null)
  const [preselectedTripId, setPreselectedTripId] = useState<string | undefined>(undefined)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteBudget, setConfirmDeleteBudget] = useState<{ id: string; name: string } | null>(null)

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
    setBudgetToEdit(null)
    setPreselectedTripId(initialNewForTripId)
    setIsCreateModalOpen(true)
    router.replace("/budget", { scroll: false })
  }, [initialNewForTripId, trips, router])

  // Extract distinct years from budgets
  const availableYears = useMemo(() => {
    const years = new Set<number>()
    budgets.forEach((b) => {
      if (b.startDate) years.add(new Date(b.startDate).getFullYear())
      else if (b.trip?.startDate) years.add(new Date(b.trip.startDate).getFullYear())
      else years.add(new Date(b.createdAt).getFullYear())
    })
    years.add(initialYear)
    return Array.from(years).sort((a, b) => b - a)
  }, [budgets, initialYear])

  // Filter & Sort budgets
  const filteredBudgets = useMemo(() => {
    const list = budgets.filter((b) => {
      // Search match
      const matchSearch =
        searchTerm.trim() === "" ||
        b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.trip?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.participants.some((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))

      // Year match
      if (!matchSearch) return false
      if (yearFilter === "all") return true

      const bYear = b.startDate
        ? new Date(b.startDate).getFullYear()
        : b.trip?.startDate
        ? new Date(b.trip.startDate).getFullYear()
        : new Date(b.createdAt).getFullYear()

      return bYear.toString() === yearFilter
    })

    // Sort by trip/budget start date ascending
    return list.sort((a, b) => {
      const dateA = a.startDate || a.trip?.startDate || (typeof a.createdAt === "string" ? a.createdAt : a.createdAt.toISOString())
      const dateB = b.startDate || b.trip?.startDate || (typeof b.createdAt === "string" ? b.createdAt : b.createdAt.toISOString())
      return dateA.localeCompare(dateB)
    })
  }, [budgets, searchTerm, yearFilter])

  // Overall Statistics
  const overallStats = useMemo(() => {
    const totalSpent = filteredBudgets.reduce(
      (sum, b) => sum + calculateTotalExpenses(b.expenses, b.categories),
      0
    )
    const totalBudgetLimit = filteredBudgets.reduce(
      (sum, b) => sum + (b.totalBudget || 0),
      0
    )
    const totalExpensesCount = filteredBudgets.reduce(
      (sum, b) => sum + b.expenses.length,
      0
    )

    return {
      totalSpent,
      totalBudgetLimit,
      totalExpensesCount,
      budgetCount: filteredBudgets.length,
    }
  }, [filteredBudgets])

  const handleDeleteConfirm = async () => {
    if (!confirmDeleteBudget) return
    const { id, name } = confirmDeleteBudget

    setDeletingId(id)
    try {
      await deleteTripBudget(id)
      useStore.getState().addToast({
        type: "info",
        title: "Budget gelöscht",
        description: `Reise-Budget "${name}" wurde entfernt.`,
      })
      setConfirmDeleteBudget(null)
      router.refresh()
    } catch (err: any) {
      console.error("Fehler beim Löschen:", err)
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Löschen",
        description: err.message || "Das Reise-Budget konnte nicht gelöscht werden.",
      })
    } finally {
      setDeletingId(null)
    }
  }

  const handleEdit = (budget: TripBudget) => {
    setBudgetToEdit(budget)
    setIsCreateModalOpen(true)
  }

  const handleExportCsv = (budget: TripBudget) => {
    try {
      const filename = downloadTripBudgetCsv(budget)
      useStore.getState().addToast({
        type: "success",
        title: "CSV exportiert",
        description: `Die Datei "${filename}" wurde erfolgreich heruntergeladen.`,
      })
    } catch (err: any) {
      console.error("Fehler beim CSV-Export:", err)
      useStore.getState().addToast({
        type: "error",
        title: "Export fehlgeschlagen",
        description: err.message || "Die CSV-Datei konnte nicht generiert werden.",
      })
    }
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto p-4 sm:p-6 md:p-8 pt-5 sm:pt-6 md:pt-8 pb-24 md:pb-28 flex flex-col gap-6 md:gap-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-white/10">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          Budget- &amp; Reisekosten
        </h1>

        <button
          type="button"
          onClick={() => {
            setBudgetToEdit(null)
            setIsCreateModalOpen(true)
          }}
          className="btn-glass w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 shrink-0 min-h-[44px] sm:min-h-0"
        >
          <Plus className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
          <span>Neues Reise-Budget</span>
        </button>
      </div>

      {/* KPI Cards Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Spent */}
        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Gesamtausgaben
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
              {formatCurrency(overallStats.totalSpent)}
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            in {overallStats.budgetCount} Reise-Budgets
          </span>
        </div>

        {/* Total Budget Limit */}
        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Geplantes Budgetlimit
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
              {overallStats.totalBudgetLimit > 0
                ? formatCurrency(overallStats.totalBudgetLimit)
                : "Kein Limit"}
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {overallStats.totalBudgetLimit > 0
              ? `${Math.round((overallStats.totalSpent / overallStats.totalBudgetLimit) * 100)}% ausgeschöpft`
              : "Kein Limit hinterlegt"}
          </span>
        </div>

        {/* Expenses Count */}
        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Erfasste Ausgaben
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
              {overallStats.totalExpensesCount}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Belege &amp; Posten</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Ø {overallStats.budgetCount > 0 ? formatNumber(overallStats.totalExpensesCount / overallStats.budgetCount, 1) : "0"} pro Reise
          </span>
        </div>

        {/* Active Budgets */}
        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Reise-Budgets
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
              {filteredBudgets.length}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">aktiv</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {yearFilter === "all" ? "Alle Jahre" : `im Jahr ${yearFilter}`}
          </span>
        </div>
      </div>

      {/* Filter & Search Toolbar (konzentrisch 16 - 8 = 8px) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-2xl p-2 shadow-xs">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Reise oder Teilnehmer suchen..."
            aria-label="Reise oder Teilnehmer suchen"
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-[#070c12]/70 text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>

        <div className="relative w-full sm:w-auto shrink-0">
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Nach Jahr filtern"
            className="w-full sm:w-auto appearance-none pl-3 pr-9 py-2 rounded-lg text-sm border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-[#070c12]/70 text-slate-700 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
          >
            <option value="all" className="bg-white dark:bg-[#0d141d]">Alle Jahre</option>
            {availableYears.map((y) => (
              <option key={y} value={y.toString()} className="bg-white dark:bg-[#0d141d]">
                Jahr {y}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        </div>
      </div>

      {/* Budget Cards Grid */}
      {filteredBudgets.length === 0 ? (
        <EmptyState
          variant={searchTerm || yearFilter !== "all" ? "subwell" : "card"}
          icon={Wallet}
          title={budgets.length === 0 ? "Noch keine Reise-Budgets vorhanden" : "Keine Reise-Budgets gefunden"}
          description={
            budgets.length === 0
              ? "Lege dein erstes Reise-Budget an, um Ausgaben unterwegs festzuhalten und mit Reisepartnern aufzuteilen."
              : "Passe deine Suchbegriffe oder den Jahresfilter an."
          }
          actionLabel={
            budgets.length === 0
              ? "Jetzt Budget anlegen"
              : searchTerm || yearFilter !== "all"
              ? "Filter zurücksetzen"
              : undefined
          }
          onAction={() => {
            if (budgets.length === 0) {
              setBudgetToEdit(null)
              setIsCreateModalOpen(true)
            } else {
              setSearchTerm("")
              setYearFilter("all")
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBudgets.map((budget) => {
            const totalSpent = calculateTotalExpenses(budget.expenses, budget.categories)
            const hasLimit = budget.totalBudget && budget.totalBudget > 0
            const percentUsed = hasLimit
              ? Math.min(100, (totalSpent / budget.totalBudget!) * 100)
              : 0
            const isOverBudget = hasLimit && totalSpent > budget.totalBudget!

            return (
              <div
                key={budget.id}
                className="group relative bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 hover:border-brand-500/50 rounded-xl p-5 shadow-xs hover:shadow-lg hover:shadow-brand-500/5 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1 min-w-0">
                      <Link href={`/budget/${budget.id}`}>
                        <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                          {budget.name}
                        </h3>
                      </Link>

                      {/* Dates or Linked Trip */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {budget.startDate && (
                          <span className="flex items-center gap-1 font-mono tabular-nums">
                            <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                            {budget.startDate} {budget.endDate ? `– ${budget.endDate}` : ""}
                          </span>
                        )}
                        {budget.trip && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 font-medium">
                            <Plane className="w-3 h-3 text-brand-500" aria-hidden="true" />
                            {budget.trip.title}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Inline Action buttons (6px) */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleExportCsv(budget)}
                        className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
                        title="CSV exportieren"
                        aria-label={`${budget.name} als CSV exportieren`}
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(budget)}
                        className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
                        title="Budget bearbeiten"
                        aria-label={`${budget.name} bearbeiten`}
                      >
                        <Edit2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteBudget({ id: budget.id, name: budget.name })}
                        disabled={deletingId === budget.id}
                        className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 flex items-center justify-center disabled:opacity-50"
                        title="Budget löschen"
                        aria-label={`${budget.name} löschen`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Financial Stats (Haarlinie statt Innen-Box) */}
                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/10 mb-4">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Gesamtausgaben
                      </span>
                      <span className="text-lg font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
                        {formatCurrency(totalSpent, budget.currency)}
                      </span>
                    </div>

                    {/* Progress bar if budget limit exists */}
                    {hasLimit && (
                      <div className="mt-2.5">
                        <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                          <span className="font-mono tabular-nums">Limit: {formatCurrency(budget.totalBudget, budget.currency)}</span>
                          <span className={isOverBudget ? "text-rose-600 dark:text-rose-400 font-bold font-mono tabular-nums" : "font-mono tabular-nums"}>
                            {Math.round((totalSpent / budget.totalBudget!) * 100)}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isOverBudget
                                ? "bg-rose-500"
                                : percentUsed > 85
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                            }`}
                            style={{ width: `${percentUsed}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer: Participants & Link */}
                <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2">
                  {/* Participants avatar stack */}
                  <div className="flex items-center gap-2 overflow-hidden">
                    <AvatarGroup
                      profiles={budget.participants.map(p => ({
                        id: p.id,
                        name: p.name,
                        color: p.color || "#0284c7",
                      }))}
                      size="xs"
                      max={4}
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
                      {budget.expenses.length} Posten
                    </span>
                  </div>

                  {/* Go to Details Link */}
                  <Link
                    href={`/budget/${budget.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 group-hover:translate-x-0.5 transition-all"
                  >
                    <span>Details</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal for creating / editing budget */}
      <CreateBudgetModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false)
          setBudgetToEdit(null)
          setPreselectedTripId(undefined)
        }}
        profiles={profiles}
        trips={trips}
        selectedYear={initialYear}
        budgetToEdit={budgetToEdit}
        initialTripId={preselectedTripId}
      />

      <ConfirmModal
        isOpen={!!confirmDeleteBudget}
        title="Reise-Budget löschen?"
        description={`Möchtest du das Reise-Budget "${confirmDeleteBudget?.name ?? ""}" wirklich unwiderruflich löschen?`}
        confirmLabel="Löschen"
        isPending={!!deletingId}
        onConfirm={handleDeleteConfirm}
        onClose={() => setConfirmDeleteBudget(null)}
      />
    </div>
  )
}
