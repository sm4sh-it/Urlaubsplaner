"use client"

import React, { useState, useEffect, useId } from "react"
import { X, Save, Calendar, Tag, User, Users, AlignLeft, Check, ArrowRightLeft, ChevronDown } from "lucide-react"
import { BudgetCategory, BudgetExpense, BudgetParticipant } from "@/types"
import { formatCurrency, isSettlementCategory } from "@/lib/budgetUtils"
import { addBudgetExpense, updateBudgetExpense } from "@/app/actions/budgetActions"
import { useRouter } from "next/navigation"
import { useStore } from "@/store/useStore"

interface ExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  budgetId: string
  currency: string
  participants: BudgetParticipant[]
  categories: BudgetCategory[]
  expenseToEdit?: BudgetExpense | null
  initialExpenseData?: {
    title?: string
    amount?: number | string
    categoryId?: string
    payerId?: string
    splitParticipantIds?: string[]
    notes?: string
  } | null
  defaultDate?: string
  onOpenCategoryModal?: () => void
}

export default function ExpenseModal({
  isOpen,
  onClose,
  budgetId,
  currency,
  participants,
  categories,
  expenseToEdit,
  initialExpenseData,
  defaultDate,
  onOpenCategoryModal,
}: ExpenseModalProps) {
  const router = useRouter()
  const titleId = useId()
  const todayStr = new Date().toISOString().split("T")[0]

  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState<string>("")
  const [date, setDate] = useState(defaultDate || todayStr)
  const [notes, setNotes] = useState("")
  const [categoryId, setCategoryId] = useState<string>("")
  const [payerId, setPayerId] = useState<string>("")

  // Split mode: "equal" | "custom"
  const [splitMode, setSplitMode] = useState<"equal" | "custom">("equal")
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<string[]>([])
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({})

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (expenseToEdit) {
      setTitle(expenseToEdit.title)
      setAmount(expenseToEdit.amount.toString())
      setDate(expenseToEdit.date || todayStr)
      setNotes(expenseToEdit.notes || "")
      setCategoryId(expenseToEdit.categoryId || "")
      setPayerId(expenseToEdit.payerId || (participants[0]?.id ?? ""))

      const splitParticipantIds = expenseToEdit.splits.map((s) => s.participantId)
      setSelectedParticipantIds(splitParticipantIds)

      // Check if splits were equal or custom
      const total = expenseToEdit.amount
      const count = expenseToEdit.splits.length
      const expectedShare = count > 0 ? total / count : 0
      const isCustom = expenseToEdit.splits.some(
        (s) => Math.abs(s.amount - expectedShare) > 0.02
      )

      if (isCustom) {
        setSplitMode("custom")
        const customMap: Record<string, string> = {}
        expenseToEdit.splits.forEach((s) => {
          customMap[s.participantId] = s.amount.toString()
        })
        setCustomSplits(customMap)
      } else {
        setSplitMode("equal")
        setCustomSplits({})
      }
    } else if (initialExpenseData) {
      setTitle(initialExpenseData.title || "")
      setAmount(initialExpenseData.amount !== undefined ? initialExpenseData.amount.toString() : "")
      setDate(defaultDate || todayStr)
      setNotes(initialExpenseData.notes || "")
      setCategoryId(initialExpenseData.categoryId || categories[0]?.id || "")
      setPayerId(initialExpenseData.payerId || participants[0]?.id || "")
      setSplitMode("equal")
      setSelectedParticipantIds(
        initialExpenseData.splitParticipantIds || participants.map((p) => p.id)
      )
      setCustomSplits({})
      setError(null)
    } else {
      setTitle("")
      setAmount("")
      setDate(defaultDate || todayStr)
      setNotes("")
      setCategoryId(categories[0]?.id || "")
      setPayerId(participants[0]?.id || "")
      setSplitMode("equal")
      // By default, select all participants
      setSelectedParticipantIds(participants.map((p) => p.id))
      setCustomSplits({})
      setError(null)
    }
  }, [isOpen, expenseToEdit, initialExpenseData, participants, categories, defaultDate])

  const parsedAmount = parseFloat(amount) || 0

  // Calculate equal split amounts
  const equalShare =
    selectedParticipantIds.length > 0
      ? Math.round((parsedAmount / selectedParticipantIds.length) * 100) / 100
      : 0

  // Calculate custom split sum
  const customSum = Object.values(customSplits).reduce(
    (sum, val) => sum + (parseFloat(val) || 0),
    0
  )
  const customDiff = Math.round((parsedAmount - customSum) * 100) / 100

  const handleToggleParticipant = (id: string) => {
    setSelectedParticipantIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    )
  }

  const handleCustomSplitChange = (participantId: string, val: string) => {
    setCustomSplits((prev) => ({
      ...prev,
      [participantId]: val,
    }))
  }

  const handleSelectAll = () => {
    setSelectedParticipantIds(participants.map((p) => p.id))
  }

  const handleDeselectAll = () => {
    setSelectedParticipantIds([])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError("Bitte gib einen Titel für die Ausgabe ein.")
      return
    }

    if (parsedAmount <= 0) {
      setError("Der Betrag muss größer als 0 sein.")
      return
    }

    if (!payerId) {
      setError("Bitte wähle aus, wer den Betrag bezahlt hat.")
      return
    }

    let finalSplits: { participantId: string; amount: number }[] = []

    if (splitMode === "equal") {
      if (selectedParticipantIds.length === 0) {
        setError("Bitte wähle mindestens einen beteiligten Teilnehmer aus.")
        return
      }

      // Calculate splits with cents rounding correction
      const baseShare = Math.floor((parsedAmount / selectedParticipantIds.length) * 100) / 100
      let remainder = Math.round((parsedAmount - baseShare * selectedParticipantIds.length) * 100)

      finalSplits = selectedParticipantIds.map((pId) => {
        let pShare = baseShare
        if (remainder > 0) {
          pShare += 0.01
          remainder -= 1
        }
        return {
          participantId: pId,
          amount: Math.round(pShare * 100) / 100,
        }
      })
    } else {
      // Custom mode validation
      if (Math.abs(customDiff) > 0.01) {
        setError(
          `Die Summe der Einzelbeträge (${formatCurrency(customSum, currency)}) stimmt nicht mit dem Gesamtbetrag (${formatCurrency(parsedAmount, currency)}) überein.`
        )
        return
      }

      finalSplits = Object.entries(customSplits)
        .map(([pId, val]) => ({
          participantId: pId,
          amount: parseFloat(val) || 0,
        }))
        .filter((s) => s.amount > 0)

      if (finalSplits.length === 0) {
        setError("Mindestens ein Teilnehmer muss einen Anteil größer als 0 erhalten.")
        return
      }
    }

    setIsSubmitting(true)
    setError(null)

    try {
      if (expenseToEdit) {
        const res = await updateBudgetExpense(expenseToEdit.id, budgetId, {
          title: title.trim(),
          amount: parsedAmount,
          date,
          notes: notes.trim() || null,
          categoryId: categoryId || null,
          payerId,
          splits: finalSplits,
        })
        if (!res.success) {
          setError(res.error || "Fehler beim Aktualisieren")
          useStore.getState().addToast({
            type: "error",
            title: "Fehler beim Speichern",
            description: res.error || "Die Ausgabe konnte nicht aktualisiert werden.",
          })
          setIsSubmitting(false)
          return
        }

        useStore.getState().addToast({
          type: "success",
          title: "Ausgabe aktualisiert",
          description: `"${title.trim()}" (${formatCurrency(parsedAmount, currency)}) gespeichert.`,
        })
      } else {
        const res = await addBudgetExpense(budgetId, {
          title: title.trim(),
          amount: parsedAmount,
          date,
          notes: notes.trim() || null,
          categoryId: categoryId || null,
          payerId,
          splits: finalSplits,
        })
        if (!res.success) {
          setError(res.error || "Fehler beim Erfassen")
          useStore.getState().addToast({
            type: "error",
            title: "Fehler beim Erfassen",
            description: res.error || "Die Ausgabe konnte nicht gespeichert werden.",
          })
          setIsSubmitting(false)
          return
        }

        useStore.getState().addToast({
          type: "success",
          title: "Ausgabe erfasst",
          description: `"${title.trim()}" (${formatCurrency(parsedAmount, currency)}) hinzugefügt.`,
        })
      }

      onClose()
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Unerwarteter Fehler")
      useStore.getState().addToast({
        type: "error",
        title: "Fehler",
        description: err.message || "Ein unerwarteter Fehler ist aufgetreten.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-[#0d141d] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
          <h2 id={titleId} className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {expenseToEdit ? "Ausgabe bearbeiten" : "Neue Ausgabe erfassen"}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex flex-col flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-4 sm:p-6 gap-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-sm font-medium">
              {error}
            </div>
          )}

          {/* Title & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Beschreibung / Titel *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="z. B. Abendessen, Mietwagen, Hotel"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Betrag ({currency}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm font-bold font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          {/* Date & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                Datum
              </label>
              <input
                type="date"
                lang="de-DE"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono tabular-nums"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  Kategorie
                </label>
                {onOpenCategoryModal && (
                  <button
                    type="button"
                    onClick={onOpenCategoryModal}
                    className="text-[11px] font-semibold text-brand-700 dark:text-brand-400 hover:underline cursor-pointer"
                  >
                    + Neu
                  </button>
                )}
              </div>
              <div className="relative">
                <select
                  value={categoryId}
                  onChange={(e) => {
                    const newCatId = e.target.value
                    setCategoryId(newCatId)
                    const chosenCat = categories.find((c) => c.id === newCatId)
                    if (isSettlementCategory(chosenCat) && !title) {
                      setTitle("Ausgleichszahlung")
                    }
                  }}
                  className="w-full appearance-none pl-3.5 pr-9 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-700 dark:text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                >
                  <option value="">-- Ohne Kategorie --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Info Banner if Ausgleich category is chosen */}
          {categories.find((c) => c.id === categoryId && isSettlementCategory(c)) && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-900 dark:text-cyan-200 text-xs animate-in fade-in">
              <ArrowRightLeft className="w-4 h-4 text-cyan-700 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-0.5">
                <span className="font-bold">Ausgleichszahlung (Schuldentransfer)</span>
                <span className="text-cyan-800 dark:text-cyan-300">
                  Wird direkt in den Salden verrechnet, fließt aber <strong>nicht</strong> in die Gesamtsumme der Reisekosten ein.
                </span>
              </div>
            </div>
          )}
          {/* Payer (Bezahlt von) */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-brand-500" aria-hidden="true" />
              Bezahlt von *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {participants.map((p) => {
                const isSelected = payerId === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPayerId(p.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-brand-50 dark:bg-brand-500/15 border-brand-500/50 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500/30"
                        : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                      style={{ backgroundColor: p.color || "#3b82f6" }}
                    />
                    <span className="truncate">{p.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Split Mode Selector */}
          <div className="border-t border-slate-100 dark:border-white/10 pt-3">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-brand-500" aria-hidden="true" />
                Aufteilung (Split) *
              </label>
              <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSplitMode("equal")}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    splitMode === "equal"
                      ? "bg-white dark:bg-[#161f28] text-slate-800 dark:text-slate-100 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Gleichmäßig
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSplitMode("custom")
                    // Initialize custom splits if empty
                    if (Object.keys(customSplits).length === 0 && selectedParticipantIds.length > 0) {
                      const initialMap: Record<string, string> = {}
                      selectedParticipantIds.forEach((id) => {
                        initialMap[id] = equalShare.toString()
                      })
                      setCustomSplits(initialMap)
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    splitMode === "custom"
                      ? "bg-white dark:bg-[#161f28] text-slate-800 dark:text-slate-100 shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Individuell (€)
                </button>
              </div>
            </div>

            {/* Split Mode 1: Equal Checkbox List */}
            {splitMode === "equal" && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">
                    Ø Anteil pro Kopf:{" "}
                    <strong className="text-slate-700 dark:text-slate-200 font-bold">
                      {formatCurrency(equalShare, currency)}
                    </strong>
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="text-brand-700 dark:text-brand-400 font-semibold hover:underline cursor-pointer"
                    >
                      Alle
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={handleDeselectAll}
                      className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:underline cursor-pointer"
                    >
                      Keine
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {participants.map((p) => {
                    const isSelected = selectedParticipantIds.includes(p.id)
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleToggleParticipant(p.id)}
                        className={`flex items-center justify-between p-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-brand-50/80 dark:bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300"
                            : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-slate-300 opacity-70"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: p.color || "#3b82f6" }}
                          />
                          <span className="truncate">{p.name}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0" aria-hidden="true" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Split Mode 2: Custom Amount Inputs */}
            {splitMode === "custom" && (
              <div className="flex flex-col gap-2 bg-slate-50/80 dark:bg-[#070c12]/60 border border-slate-200/80 dark:border-white/10 rounded-xl p-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200/80 dark:border-white/10">
                  <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Gesamt: {formatCurrency(parsedAmount, currency)}
                  </span>
                  <span
                    className={`font-bold font-mono tabular-nums ${
                      Math.abs(customDiff) < 0.01
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-rose-700 dark:text-rose-400"
                    }`}
                  >
                    {Math.abs(customDiff) < 0.01
                      ? "Ausgeglichen"
                      : `Differenz: ${customDiff > 0 ? "+" : ""}${formatCurrency(customDiff, currency)}`}
                  </span>
                </div>

                <div className="divide-y divide-slate-200/70 dark:divide-white/10 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                  {participants.map((p) => {
                    const currentVal = customSplits[p.id] || ""
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: p.color || "#3b82f6" }}
                          />
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                            {p.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={currentVal}
                            onChange={(e) => handleCustomSplitChange(p.id, e.target.value)}
                            placeholder="0.00"
                            className="w-24 px-2 py-1 text-right text-xs font-bold font-mono tabular-nums rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                          />
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{currency}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <AlignLeft className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              Notizen / Details (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="z. B. Belegnummer, Link, Aufteilungsgrund..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 flex items-center justify-end gap-2 shrink-0">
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
                {isSubmitting ? "Wird gespeichert..." : expenseToEdit ? "Speichern" : "Ausgabe erfassen"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
