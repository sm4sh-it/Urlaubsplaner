"use client"

import React, { useState, useEffect, useId } from "react"
import { X, Save, ChevronDown, Trash2 } from "lucide-react"
import {
  LuggageType,
  PackingCategory,
  PackingItem,
  PackingParticipant,
} from "@/types"
import { addPackingItem, updatePackingItem } from "@/app/actions/packingActions"
import { useStore } from "@/store/useStore"

interface PackingItemModalProps {
  isOpen: boolean
  onClose: () => void
  packingListId: string
  categories: PackingCategory[]
  participants: PackingParticipant[]
  itemToEdit?: PackingItem | null
  defaultCategoryId?: string
  defaultLuggageType?: LuggageType | ""
  defaultIsShared?: boolean
  defaultAssigneeId?: string
  onSaved: (item: PackingItem, isEdit: boolean) => void
  onDelete?: (item: PackingItem) => Promise<void> | void
}

export default function PackingItemModal({
  isOpen,
  onClose,
  packingListId,
  categories,
  participants,
  itemToEdit,
  defaultCategoryId,
  defaultLuggageType = "",
  defaultIsShared = false,
  defaultAssigneeId = "",
  onSaved,
  onDelete,
}: PackingItemModalProps) {
  const titleId = useId()
  const [title, setTitle] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [amount, setAmount] = useState(1)
  const [unit, setUnit] = useState("")
  const [isShared, setIsShared] = useState(false)
  const [assigneeId, setAssigneeId] = useState("")
  const [luggageType, setLuggageType] = useState<LuggageType | "">("")
  const [needsPurchase, setNeedsPurchase] = useState(false)
  const [notes, setNotes] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    if (itemToEdit) {
      setTitle(itemToEdit.title)
      setCategoryId(itemToEdit.categoryId)
      setAmount(itemToEdit.amount)
      setUnit(itemToEdit.unit || "")
      setIsShared(itemToEdit.isShared)
      setAssigneeId(itemToEdit.assigneeId || "")
      setLuggageType((itemToEdit.luggageType as LuggageType) || "")
      setNeedsPurchase(itemToEdit.needsPurchase)
      setNotes(itemToEdit.notes || "")
    } else {
      setTitle("")
      setCategoryId(defaultCategoryId || categories[0]?.id || "")
      setAmount(1)
      setUnit("")
      setIsShared(defaultIsShared)
      setAssigneeId(defaultAssigneeId)
      setLuggageType(defaultLuggageType || "")
      setNeedsPurchase(false)
      setNotes("")
    }
    setError(null)
    setIsDeleting(false)
  }, [isOpen, itemToEdit, defaultCategoryId, defaultLuggageType, defaultIsShared, defaultAssigneeId, categories])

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError("Bitte gib eine Bezeichnung ein.")
      return
    }
    if (!categoryId) {
      setError("Bitte wähle eine Kategorie.")
      return
    }

    setIsSaving(true)
    setError(null)

    const payload = {
      categoryId,
      title: title.trim(),
      amount: Math.max(1, Math.min(999, Number(amount) || 1)),
      unit: unit.trim() || null,
      isShared,
      assigneeId: assigneeId || null,
      luggageType: (luggageType || null) as LuggageType | null,
      needsPurchase,
      notes: notes.trim() || null,
    }

    const res = itemToEdit
      ? await updatePackingItem(itemToEdit.id, packingListId, payload)
      : await addPackingItem(packingListId, payload)

    setIsSaving(false)

    if (!res.success || !res.data) {
      setError(res.error || "Gegenstand konnte nicht gespeichert werden.")
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Speichern",
        description: res.error || "Gegenstand konnte nicht gespeichert werden.",
      })
      return
    }

    onSaved(
      {
        ...res.data,
        createdAt:
          res.data.createdAt instanceof Date
            ? res.data.createdAt.toISOString()
            : res.data.createdAt,
        updatedAt:
          res.data.updatedAt instanceof Date
            ? res.data.updatedAt.toISOString()
            : res.data.updatedAt,
      } as PackingItem,
      Boolean(itemToEdit)
    )
    useStore.getState().addToast({
      type: "success",
      title: itemToEdit ? "Gegenstand aktualisiert" : "Gegenstand hinzugefügt",
      description: `"${payload.title}" wurde gespeichert.`,
    })
    onClose()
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
        className="w-full max-w-lg bg-white dark:bg-[#0d141d] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
          <h2
            id={titleId}
            className="text-lg font-bold text-slate-800 dark:text-slate-100"
          >
            {itemToEdit ? "Gegenstand bearbeiten" : "Gegenstand hinzufügen"}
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
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-4 sm:p-6 flex flex-col gap-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="item-title"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Bezeichnung *
            </label>
            <input
              id="item-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z. B. Sonnencreme LSF 50"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="item-category"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Kategorie
              </label>
              <div className="relative">
                <select
                  id="item-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id} className="bg-white dark:bg-[#0d141d]">
                      {cat.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="item-amount"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
                >
                  Menge
                </label>
                <input
                  id="item-amount"
                  type="number"
                  min={1}
                  max={999}
                  value={amount}
                  onChange={(e) => setAmount(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm font-mono tabular-nums font-bold focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <div>
                <label
                  htmlFor="item-unit"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
                >
                  Einheit
                </label>
                <input
                  id="item-unit"
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="Stück"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Art
              </span>
              <div className="flex items-center p-1 bg-slate-100 dark:bg-white/10 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setIsShared(false)}
                  className={`flex-1 py-2 px-2.5 rounded-lg transition-all cursor-pointer ${
                    !isShared
                      ? "bg-white dark:bg-[#161f28] text-slate-800 dark:text-slate-100 shadow-xs font-bold"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Persönlich
                </button>
                <button
                  type="button"
                  onClick={() => setIsShared(true)}
                  className={`flex-1 py-2 px-2.5 rounded-lg transition-all cursor-pointer ${
                    isShared
                      ? "bg-white dark:bg-[#161f28] text-slate-800 dark:text-slate-100 shadow-xs font-bold"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Gemeinschaft
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="item-assignee"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Zuweisung
              </label>
              <div className="relative">
                <select
                  id="item-assignee"
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-[#0d141d]">
                    Unzugewiesen
                  </option>
                  {participants.map((p) => (
                    <option key={p.id} value={p.id} className="bg-white dark:bg-[#0d141d]">
                      {p.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label
                htmlFor="item-luggage"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
              >
                Gepäckstück
              </label>
              <div className="relative">
                <select
                  id="item-luggage"
                  value={luggageType}
                  onChange={(e) => setLuggageType(e.target.value as LuggageType | "")}
                  className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-[#0d141d]">
                    Nicht festgelegt
                  </option>
                  <option value="HAND_LUGGAGE" className="bg-white dark:bg-[#0d141d]">
                    Handgepäck
                  </option>
                  <option value="CHECKED_LUGGAGE" className="bg-white dark:bg-[#0d141d]">
                    Koffer / Aufgabegepäck
                  </option>
                  <option value="ON_BODY" className="bg-white dark:bg-[#0d141d]">
                    Am Körper
                  </option>
                </select>
                <ChevronDown
                  className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>

            <label
              htmlFor="item-needs-purchase"
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-slate-50/80 dark:bg-[#070c12]/60 border border-slate-200/80 dark:border-white/10 cursor-pointer select-none min-h-[42px]"
            >
              <input
                id="item-needs-purchase"
                name="needsPurchase"
                type="checkbox"
                checked={needsPurchase}
                onChange={(e) => setNeedsPurchase(e.target.checked)}
                className="w-4 h-4 rounded accent-[#ea580c] cursor-pointer"
              />
              <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                Muss noch besorgt werden
              </span>
            </label>
          </div>

          <div>
            <label
              htmlFor="item-notes"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Notiz (Optional)
            </label>
            <input
              id="item-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="z. B. Reisegröße, LSF 50, mit USB-C"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          </div>

          <div className="flex items-center justify-between gap-2 p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 shrink-0">
            <div>
              {itemToEdit && onDelete && (
                <button
                  type="button"
                  disabled={isSaving || isDeleting}
                  aria-label="Löschen"
                  title="Löschen"
                  onClick={async () => {
                    setIsDeleting(true)
                    await onDelete(itemToEdit)
                    setIsDeleting(false)
                    onClose()
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[40px] sm:min-h-0 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg font-medium transition-colors cursor-pointer text-sm disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{isDeleting ? "Löscht..." : "Löschen"}</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                disabled={isDeleting}
                className="px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-0 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg font-medium transition-colors cursor-pointer text-sm whitespace-nowrap disabled:opacity-50"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                disabled={isSaving || isDeleting}
                className="px-4 sm:px-5 py-2 min-h-[40px] sm:min-h-0 btn-primary-tinted font-semibold flex items-center gap-2 text-sm disabled:opacity-50"
              >
                <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isSaving ? "Speichert..." : "Speichern"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
