"use client"

import React, { useState, useMemo } from "react"
import {
  Plus,
  Search,
  Receipt,
  Trash2,
  Edit2,
  Calendar,
  Users,
  Filter,
  ArrowRightLeft,
  Download,
  ChevronDown,
} from "lucide-react"
import { BudgetCategory, BudgetExpense, BudgetParticipant } from "@/types"
import { formatCurrency, isSettlementExpense } from "@/lib/budgetUtils"
import { deleteBudgetExpense } from "@/app/actions/budgetActions"
import { useRouter } from "next/navigation"
import CategoryIcon from "./CategoryIcon"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useStore } from "@/store/useStore"

interface ExpensesTabProps {
  budgetId: string
  currency: string
  expenses: BudgetExpense[]
  categories: BudgetCategory[]
  participants: BudgetParticipant[]
  onOpenExpenseModal: (expense?: BudgetExpense | null) => void
  onExportCsv?: (filteredExpenses?: BudgetExpense[], filterLabel?: string) => void
}

export default function ExpensesTab({
  budgetId,
  currency,
  expenses,
  categories,
  participants,
  onOpenExpenseModal,
  onExportCsv,
}: ExpensesTabProps) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all")
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteExpense, setConfirmDeleteExpense] = useState<{ id: string; title: string } | null>(null)

  // Filter expenses by search term and category
  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      const matchesSearch =
        exp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (exp.notes && exp.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (exp.payer?.name && exp.payer.name.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchesCategory =
        selectedCategoryFilter === "all" ||
        (selectedCategoryFilter === "uncategorized" && !exp.categoryId) ||
        exp.categoryId === selectedCategoryFilter

      return matchesSearch && matchesCategory
    })
  }, [expenses, searchTerm, selectedCategoryFilter])

  const handleDeleteConfirm = async () => {
    if (!confirmDeleteExpense) return
    const { id, title } = confirmDeleteExpense

    setDeletingId(id)
    try {
      await deleteBudgetExpense(id, budgetId)
      useStore.getState().addToast({
        type: "info",
        title: "Ausgabe gelöscht",
        description: `Ausgabe "${title}" wurde entfernt.`,
      })
      setConfirmDeleteExpense(null)
      router.refresh()
    } catch (err: any) {
      console.error("Fehler beim Löschen der Ausgabe:", err)
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Löschen",
        description: err.message || "Die Ausgabe konnte nicht gelöscht werden.",
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Action & Filter Bar (konzentrisch 16 - 8 = 8px) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-2xl p-2 shadow-xs">
        <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              placeholder="Ausgaben durchsuchen..."
              aria-label="Ausgaben durchsuchen"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-[#070c12]/70 text-slate-800 dark:text-slate-100 text-xs sm:text-sm placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors"
            />
          </div>

          {/* Category Filter Dropdown */}
          <div className="relative shrink-0">
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              aria-label="Nach Kategorie filtern"
              className="w-full sm:w-auto appearance-none pl-3 pr-9 py-2 rounded-lg border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-[#070c12]/70 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
            >
              <option value="all" className="bg-white dark:bg-[#0d141d]">Alle Kategorien</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-white dark:bg-[#0d141d]">
                  {cat.name}
                </option>
              ))}
              <option value="uncategorized" className="bg-white dark:bg-[#0d141d]">Ohne Kategorie</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          {onExportCsv && expenses.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const isFiltered = searchTerm || selectedCategoryFilter !== "all"
                let filterLabel: string | undefined
                if (isFiltered) {
                  const catName = categories.find((c) => c.id === selectedCategoryFilter)?.name
                  filterLabel = [
                    searchTerm ? `Suche: "${searchTerm}"` : "",
                    selectedCategoryFilter === "uncategorized"
                      ? "Ohne Kategorie"
                      : catName
                      ? `Kategorie: ${catName}`
                      : "",
                  ]
                    .filter(Boolean)
                    .join(", ")
                }
                onExportCsv(isFiltered ? filteredExpenses : undefined, filterLabel)
              }}
              className="btn-glass inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 shrink-0 min-h-[44px] sm:min-h-0"
              title={
                searchTerm || selectedCategoryFilter !== "all"
                  ? `Gefilterte Ausgaben (${filteredExpenses.length}) als CSV exportieren`
                  : "Alle Ausgaben als CSV exportieren"
              }
            >
              <Download className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">CSV Export</span>
            </button>
          )}

          {/* Add Expense Button */}
          <button
            type="button"
            onClick={() => onOpenExpenseModal(null)}
            className="btn-glass flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 shrink-0 min-h-[44px] sm:min-h-0"
          >
            <Plus className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
            <span>Ausgabe erfassen</span>
          </button>
        </div>
      </div>

      {/* Expenses List */}
      {filteredExpenses.length === 0 ? (
        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-12 text-center flex flex-col items-center justify-center shadow-xs">
          <Receipt className="w-12 h-12 text-slate-400 dark:text-slate-600 mb-3" aria-hidden="true" />
          <h3 className="font-bold text-base text-slate-700 dark:text-slate-200">
            {searchTerm || selectedCategoryFilter !== "all"
              ? "Keine passenden Ausgaben gefunden"
              : "Noch keine Ausgaben erfasst"}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            {searchTerm || selectedCategoryFilter !== "all"
              ? "Passe deine Filter an oder suche nach einem anderen Begriff."
              : "Klicke auf 'Ausgabe erfassen', um Belege, Einkäufe oder Buchungen festzuhalten."}
          </p>
          {!searchTerm && selectedCategoryFilter === "all" && (
            <button
              type="button"
              onClick={() => onOpenExpenseModal(null)}
              className="btn-glass mt-5 inline-flex items-center gap-2 rounded-lg font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200"
            >
              <Plus className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
              <span>Erste Ausgabe anlegen</span>
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredExpenses.map((exp) => {
            const cat = categories.find((c) => c.id === exp.categoryId)
            const isSettlement = isSettlementExpense(exp, categories)

            return (
              <div
                key={exp.id}
                className="group relative bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 hover:border-brand-500/40 rounded-xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* Left: Category Icon, Title, Date & Details */}
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  {/* Category Badge Icon */}
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0 shadow-xs mt-0.5"
                    style={{ backgroundColor: cat?.color || (isSettlement ? "#06b6d4" : "#64748b") }}
                  >
                    <CategoryIcon name={cat?.icon || (isSettlement ? "arrow-right-left" : "tag")} className="w-5 h-5" />
                  </div>

                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 truncate">
                        {exp.title}
                      </span>
                      {cat && !isSettlement && (
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0"
                          style={{
                            backgroundColor: `${cat.color}18`,
                            color: cat.color || "#3b82f6",
                          }}
                        >
                          {cat.name}
                        </span>
                      )}
                      {isSettlement && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 bg-cyan-500/15 text-cyan-800 dark:text-cyan-300">
                          Ausgleich
                        </span>
                      )}
                    </div>

                    {/* Metadata Subtitle */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span className="flex items-center gap-1 font-mono tabular-nums">
                        <Calendar className="w-3 h-3 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                        {exp.date}
                      </span>

                      {/* Payer info */}
                      <span className="flex items-center gap-1.5 font-medium">
                        <span className="text-slate-500 dark:text-slate-400">Bezahlt von:</span>
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: exp.payer?.color || "#3b82f6" }}
                        />
                        <strong className="text-slate-700 dark:text-slate-300">
                          {exp.payer?.name || "Unbekannt"}
                        </strong>
                      </span>

                      {/* Splits preview / Recipient info */}
                      {isSettlement && exp.splits?.length === 1 ? (
                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
                          <span>an:</span>
                          <strong className="text-slate-700 dark:text-slate-200">
                            {exp.splits[0].participant?.name || "Empfänger"}
                          </strong>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          <Users className="w-3 h-3" aria-hidden="true" />
                          {exp.splits?.length || 0} Beteiligte
                        </span>
                      )}
                    </div>

                    {/* Notes if any */}
                    {exp.notes && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-1.5 line-clamp-1">
                        &quot;{exp.notes}&quot;
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Amount & Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 dark:border-white/10">
                  <div className="flex flex-col items-start sm:items-end">
                    <span className="text-base sm:text-lg font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
                      {formatCurrency(exp.amount, currency)}
                    </span>
                    {isSettlement ? (
                      <span className="text-[10px] text-cyan-700 dark:text-cyan-400 font-medium font-mono">
                        Nicht in Gesamtsumme
                      </span>
                    ) : exp.splits && exp.splits.length > 0 ? (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium font-mono tabular-nums">
                        Ø {formatCurrency(exp.amount / exp.splits.length, currency)} / P.
                      </span>
                    ) : null}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenExpenseModal(exp)}
                      className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
                      title="Ausgabe bearbeiten"
                      aria-label={`${exp.title} bearbeiten`}
                    >
                      <Edit2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteExpense({ id: exp.id, title: exp.title })}
                      disabled={deletingId === exp.id}
                      className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 flex items-center justify-center disabled:opacity-50"
                      title="Ausgabe löschen"
                      aria-label={`${exp.title} löschen`}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={!!confirmDeleteExpense}
        title="Ausgabe löschen?"
        description={`Möchtest du die Ausgabe "${confirmDeleteExpense?.title ?? ""}" wirklich löschen?`}
        confirmLabel="Löschen"
        isPending={!!deletingId}
        onConfirm={handleDeleteConfirm}
        onClose={() => setConfirmDeleteExpense(null)}
      />
    </div>
  )
}
