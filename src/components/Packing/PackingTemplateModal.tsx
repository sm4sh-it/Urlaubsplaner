"use client"

import React, { useState, useEffect, useMemo, useRef, useId } from "react"
import {
  X,
  Save,
  Plus,
  Trash2,
  Edit2,
  Check,
  RotateCcw,
  Search,
  ChevronDown,
  Users,
} from "lucide-react"
import {
  LuggageType,
  PackingTemplate,
  QuantityRule,
  ResolvedPackingModule,
} from "@/types"
import {
  DEFAULT_PACKING_CATEGORIES,
  QUANTITY_RULE_LABELS,
} from "@/lib/packingPresets"
import { LUGGAGE_LABELS } from "@/lib/packingUtils"
import { savePackingTemplate } from "@/app/actions/packingActions"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useStore } from "@/store/useStore"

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

interface DraftTemplateItem {
  localId: string
  category: string
  title: string
  amount: number
  unit: string
  isShared: boolean
  luggageType: LuggageType | ""
  quantityRule: QuantityRule
}

interface PackingTemplateModalProps {
  isOpen: boolean
  onClose: () => void
  moduleToEdit: ResolvedPackingModule | null
  onSaved: (savedTemplate: PackingTemplate) => void
  onReset?: (systemKey: string) => Promise<void>
}

export default function PackingTemplateModal({
  isOpen,
  onClose,
  moduleToEdit,
  onSaved,
  onReset,
}: PackingTemplateModalProps) {
  const titleId = useId()
  const [name, setName] = useState("")
  const [travelType, setTravelType] = useState("")
  const [description, setDescription] = useState("")
  const [items, setItems] = useState<DraftTemplateItem[]>([])
  const [itemSearch, setItemSearch] = useState("")

  // Quick-add draft state
  const [newTitle, setNewTitle] = useState("")
  const [newCategory, setNewCategory] = useState(DEFAULT_PACKING_CATEGORIES[0].name)
  const [customCategoryName, setCustomCategoryName] = useState("")
  const [newAmount, setNewAmount] = useState(1)
  const [newUnit, setNewUnit] = useState("")
  const [newRule, setNewRule] = useState<QuantityRule>("FIXED")
  const [newLuggage, setNewLuggage] = useState<LuggageType | "">("CHECKED_LUGGAGE")
  const [newIsShared, setNewIsShared] = useState(false)

  // Inline edit state
  const [editingLocalId, setEditingLocalId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<DraftTemplateItem | null>(null)
  const [editCustomCategory, setEditCustomCategory] = useState("")

  const bodyScrollRef = useRef<HTMLDivElement>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (error) {
      bodyScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })
    }
  }, [error])

  useEffect(() => {
    if (!isOpen) return
    setError(null)
    setItemSearch("")
    setEditingLocalId(null)
    setEditDraft(null)
    setEditCustomCategory("")
    setIsResetConfirmOpen(false)
    setNewTitle("")
    setNewCategory(DEFAULT_PACKING_CATEGORIES[0].name)
    setCustomCategoryName("")
    setNewAmount(1)
    setNewUnit("")
    setNewRule("FIXED")
    setNewLuggage("CHECKED_LUGGAGE")
    setNewIsShared(false)

    if (moduleToEdit) {
      setName(moduleToEdit.name)
      setTravelType(moduleToEdit.travelType || "")
      setDescription(moduleToEdit.description || "")
      setItems(
        moduleToEdit.items.map((item, idx) => ({
          localId: `item_${idx}_${Math.random().toString(36).slice(2, 7)}`,
          category: item.category,
          title: item.title,
          amount: item.amount || 1,
          unit: item.unit || "",
          isShared: Boolean(item.isShared),
          luggageType: (item.luggageType as LuggageType) || "",
          quantityRule:
            item.quantityRule === "LAUNDRY" || item.quantityRule === "SHIRT"
              ? item.quantityRule
              : "FIXED",
        }))
      )
    } else {
      setName("")
      setTravelType("")
      setDescription("")
      setItems([])
    }
  }, [isOpen, moduleToEdit])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isResetConfirmOpen) {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", onKeyDown, true)
    return () => window.removeEventListener("keydown", onKeyDown, true)
  }, [isOpen, isResetConfirmOpen, onClose])

  const categoryOptions = useMemo(() => {
    const names = new Set<string>(DEFAULT_PACKING_CATEGORIES.map((c) => c.name))
    items.forEach((item) => {
      if (item.category.trim()) names.add(item.category.trim())
    })
    return Array.from(names)
  }, [items])

  const groupedItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase()
    const filtered = !q
      ? items
      : items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
        )

    const orderMap = new Map(DEFAULT_PACKING_CATEGORIES.map((c, idx) => [c.name, idx]))
    const groups = new Map<string, DraftTemplateItem[]>()

    for (const item of filtered) {
      const cat = item.category.trim() || "Sonstiges"
      const list = groups.get(cat) ?? []
      list.push(item)
      groups.set(cat, list)
    }

    return Array.from(groups.entries()).sort((a, b) => {
      const oA = orderMap.get(a[0]) ?? 999
      const oB = orderMap.get(b[0]) ?? 999
      if (oA !== oB) return oA - oB
      return a[0].localeCompare(b[0], "de")
    })
  }, [items, itemSearch])

  if (!isOpen) return null

  const handleAddItem = () => {
    const trimmedTitle = newTitle.trim()
    if (!trimmedTitle) {
      setError("Bitte gib eine Bezeichnung für den neuen Eintrag ein.")
      return
    }
    const resolvedCategory =
      newCategory === "__CUSTOM__" ? customCategoryName.trim() : newCategory.trim()
    if (!resolvedCategory) {
      setError("Bitte gib einen Kategorienamen ein.")
      return
    }

    setError(null)
    const entry: DraftTemplateItem = {
      localId: `new_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      category: resolvedCategory,
      title: trimmedTitle,
      amount: newRule === "FIXED" ? Math.max(1, Math.min(999, Number(newAmount) || 1)) : 1,
      unit: newUnit.trim(),
      isShared: newIsShared,
      luggageType: newLuggage,
      quantityRule: newRule,
    }

    setItems((prev) => [...prev, entry])
    setNewTitle("")
    setNewAmount(1)
    setNewUnit("")
    if (newCategory === "__CUSTOM__") {
      setNewCategory(resolvedCategory)
      setCustomCategoryName("")
    }
  }

  const startInlineEdit = (item: DraftTemplateItem) => {
    setEditingLocalId(item.localId)
    setEditDraft({ ...item })
    setEditCustomCategory("")
    setError(null)
  }

  const commitInlineEdit = () => {
    if (!editDraft) return
    const trimmedTitle = editDraft.title.trim()
    const resolvedCategory =
      editDraft.category === "__CUSTOM__"
        ? editCustomCategory.trim()
        : editDraft.category.trim()

    if (!trimmedTitle || !resolvedCategory) {
      setError("Bezeichnung und Kategorie dürfen nicht leer sein.")
      return
    }

    setError(null)
    setItems((prev) =>
      prev.map((item) =>
        item.localId === editDraft.localId
          ? {
              ...editDraft,
              title: trimmedTitle,
              category: resolvedCategory,
              amount:
                editDraft.quantityRule === "FIXED"
                  ? Math.max(1, Math.min(999, Number(editDraft.amount) || 1))
                  : 1,
              unit: editDraft.unit.trim(),
            }
          : item
      )
    )
    setEditingLocalId(null)
    setEditDraft(null)
    setEditCustomCategory("")
  }

  const handleRemoveItem = (localId: string) => {
    setItems((prev) => prev.filter((item) => item.localId !== localId))
    if (editingLocalId === localId) {
      setEditingLocalId(null)
      setEditDraft(null)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError("Bitte gib einen Namen für das Modul ein.")
      return
    }
    if (editingLocalId && editDraft) {
      setError("Bitte übernimm oder verwirf zuerst die offene Bearbeitung eines Eintrags.")
      return
    }

    setIsSaving(true)
    setError(null)

    const res = await savePackingTemplate({
      templateId: moduleToEdit?.templateId || null,
      systemKey: moduleToEdit?.systemKey || null,
      name: name.trim(),
      description: description.trim() || null,
      travelType: travelType || null,
      items: items.map((item) => ({
        category: item.category.trim(),
        title: item.title.trim(),
        amount: item.quantityRule === "FIXED" ? Math.max(1, Math.min(999, item.amount)) : 1,
        unit: item.unit.trim() || null,
        isShared: item.isShared,
        luggageType: (item.luggageType || null) as LuggageType | null,
        quantityRule: item.quantityRule,
      })),
    })

    setIsSaving(false)

    if (!res.success || !res.data) {
      setError(res.error || "Modul konnte nicht gespeichert werden.")
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Speichern",
        description: res.error || "Modul konnte nicht gespeichert werden.",
      })
      return
    }

    const serialized: PackingTemplate = {
      ...res.data,
      createdAt:
        res.data.createdAt instanceof Date
          ? res.data.createdAt.toISOString()
          : res.data.createdAt,
      updatedAt:
        res.data.updatedAt instanceof Date
          ? res.data.updatedAt.toISOString()
          : res.data.updatedAt,
    }

    useStore.getState().addToast({
      type: "success",
      title: moduleToEdit ? "Modul gespeichert" : "Neues Modul erstellt",
      description: `"${serialized.name}" (${serialized.items.length} Einträge) ist ab sofort verfügbar.`,
    })
    onSaved(serialized)
    onClose()
  }

  const handleConfirmReset = async () => {
    if (!moduleToEdit?.systemKey || !onReset) return
    setIsResetting(true)
    await onReset(moduleToEdit.systemKey)
    setIsResetting(false)
    setIsResetConfirmOpen(false)
    onClose()
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[110] flex items-center justify-center modal-backdrop bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div
          className="w-full max-w-3xl bg-white dark:bg-[#0d141d] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90dvh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
            <div className="min-w-0">
              <h2
                id={titleId}
                className="text-lg font-bold text-slate-800 dark:text-slate-100 truncate"
              >
                {moduleToEdit
                  ? moduleToEdit.isSystem
                    ? `Standard-Modul anpassen: ${moduleToEdit.name}`
                    : `Modul bearbeiten: ${moduleToEdit.name}`
                  : "Neues Vorlagen-Modul anlegen"}
              </h2>
              {moduleToEdit?.isSystem && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Änderungen gelten für neue Packlisten. Bestehende Listen bleiben unverändert.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Dialog schließen"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <form
            onSubmit={handleSave}
            className="flex flex-col flex-1 min-h-0"
          >
            <div
              ref={bodyScrollRef}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-4 sm:p-6 flex flex-col gap-5"
            >
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-sm font-medium">
                  {error}
                </div>
              )}

              {/* Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="tpl-name"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
                  >
                    Modulname *
                  </label>
                  <input
                    id="tpl-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="z. B. Kamera & Drohne"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tpl-traveltype"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
                  >
                    Reiseart (Optional)
                  </label>
                  <div className="relative">
                    <select
                      id="tpl-traveltype"
                      value={travelType}
                      onChange={(e) => setTravelType(e.target.value)}
                      className="w-full appearance-none px-3.5 py-2.5 pr-9 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                    >
                      {TRAVEL_TYPE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-white dark:bg-[#0d141d]">
                          {opt || "Allgemein"}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <div className="sm:col-span-3">
                  <label
                    htmlFor="tpl-description"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
                  >
                    Beschreibung (Optional)
                  </label>
                  <input
                    id="tpl-description"
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Kurze Beschreibung, wann du dieses Modul nutzt..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
              </div>

              {/* Quick-Add Subwell */}
              <div className="bg-slate-50/80 dark:bg-[#070c12]/60 border border-slate-200/80 dark:border-white/10 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Neuen Eintrag hinzufügen
                  </span>
                  <button
                    type="button"
                    aria-pressed={newIsShared}
                    onClick={() => setNewIsShared((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      newIsShared
                        ? "bg-amber-50 dark:bg-amber-500/15 border-amber-500/35 text-amber-800 dark:text-amber-300"
                        : "bg-white dark:bg-[#0d141d] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{newIsShared ? "Gemeinschaft" : "Pro Person"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      name="newItemTitle"
                      aria-label="Bezeichnung des neuen Eintrags"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleAddItem()
                        }
                      }}
                      placeholder="Bezeichnung (z. B. Drohne & Akkus)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                  <div className="sm:col-span-6 relative">
                    <select
                      name="newItemCategory"
                      aria-label="Kategorie des neuen Eintrags"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full appearance-none px-3 py-2 pr-8 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                    >
                      {categoryOptions.map((cat) => (
                        <option key={cat} value={cat} className="bg-white dark:bg-[#0d141d]">
                          {cat}
                        </option>
                      ))}
                      <option value="__CUSTOM__" className="bg-white dark:bg-[#0d141d]">
                        Eigene Kategorie...
                      </option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>

                  {newCategory === "__CUSTOM__" && (
                    <div className="sm:col-span-12">
                      <input
                        type="text"
                        name="newItemCustomCategory"
                        aria-label="Eigener Kategoriename"
                        value={customCategoryName}
                        onChange={(e) => setCustomCategoryName(e.target.value)}
                        placeholder="Name der neuen Kategorie"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                    </div>
                  )}

                  <div className="sm:col-span-4 relative">
                    <select
                      name="newItemQuantityRule"
                      aria-label="Mengenregel"
                      value={newRule}
                      onChange={(e) => setNewRule(e.target.value as QuantityRule)}
                      className="w-full appearance-none px-3 py-2 pr-8 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                    >
                      <option value="FIXED" className="bg-white dark:bg-[#0d141d]">
                        {QUANTITY_RULE_LABELS.FIXED}
                      </option>
                      <option value="LAUNDRY" className="bg-white dark:bg-[#0d141d]">
                        {QUANTITY_RULE_LABELS.LAUNDRY}
                      </option>
                      <option value="SHIRT" className="bg-white dark:bg-[#0d141d]">
                        {QUANTITY_RULE_LABELS.SHIRT}
                      </option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <input
                      type="number"
                      name="newItemAmount"
                      min={1}
                      max={999}
                      disabled={newRule !== "FIXED"}
                      aria-label="Menge"
                      title={
                        newRule !== "FIXED"
                          ? "Wird automatisch aus Reisetagen und Profil-Puffer berechnet"
                          : "Feste Menge"
                      }
                      value={newRule === "FIXED" ? newAmount : 1}
                      onChange={(e) =>
                        setNewAmount(Math.max(1, Math.min(999, parseInt(e.target.value, 10) || 1)))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-sm font-mono tabular-nums font-semibold disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      name="newItemUnit"
                      aria-label="Einheit (optional)"
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      placeholder="Einheit"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>

                  <div className="sm:col-span-4 relative">
                    <select
                      name="newItemLuggageType"
                      aria-label="Gepäckart"
                      value={newLuggage}
                      onChange={(e) => setNewLuggage(e.target.value as LuggageType | "")}
                      className="w-full appearance-none px-3 py-2 pr-8 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                    >
                      <option value="" className="bg-white dark:bg-[#0d141d]">
                        Kein Gepäck-Tag
                      </option>
                      <option value="CHECKED_LUGGAGE" className="bg-white dark:bg-[#0d141d]">
                        {LUGGAGE_LABELS.CHECKED_LUGGAGE}
                      </option>
                      <option value="HAND_LUGGAGE" className="bg-white dark:bg-[#0d141d]">
                        {LUGGAGE_LABELS.HAND_LUGGAGE}
                      </option>
                      <option value="ON_BODY" className="bg-white dark:bg-[#0d141d]">
                        {LUGGAGE_LABELS.ON_BODY}
                      </option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg btn-primary-tinted text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Eintrag hinzufügen</span>
                  </button>
                </div>
              </div>

              {/* Search & Grouped Items List */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Enthaltene Einträge ({items.length})
                  </span>
                  {items.length > 0 && (
                    <div className="relative sm:w-64">
                      <Search
                        className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        name="templateItemSearch"
                        aria-label="Einträge im Modul durchsuchen"
                        value={itemSearch}
                        onChange={(e) => setItemSearch(e.target.value)}
                        placeholder="Einträge filtern..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      />
                    </div>
                  )}
                </div>

                {groupedItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#070c12]/40 py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                    {items.length === 0
                      ? "Noch keine Einträge in diesem Modul. Füge oben den ersten Eintrag hinzu."
                      : "Kein Eintrag passt zu deinem Suchbegriff."}
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {groupedItems.map(([catName, catItems]) => (
                      <div
                        key={catName}
                        className="rounded-xl border border-slate-200/80 dark:border-white/10 overflow-hidden"
                      >
                        <div className="px-4 py-2 bg-slate-50/80 dark:bg-white/[0.03] border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            {catName}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {catItems.length}
                          </span>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-white/5">
                          {catItems.map((item) => {
                            const isEditing = editingLocalId === item.localId && editDraft
                            if (isEditing && editDraft) {
                              return (
                                <div
                                  key={item.localId}
                                  className="p-3 bg-brand-500/[0.04] dark:bg-brand-500/[0.06] flex flex-col gap-2.5"
                                >
                                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                    <input
                                      type="text"
                                      name="editItemTitle"
                                      aria-label="Eintragstitel bearbeiten"
                                      value={editDraft.title}
                                      onChange={(e) =>
                                        setEditDraft({ ...editDraft, title: e.target.value })
                                      }
                                      className="sm:col-span-6 px-3 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                                    />
                                    <div className="sm:col-span-6 relative">
                                      <select
                                        name="editItemCategory"
                                        aria-label="Kategorie bearbeiten"
                                        value={editDraft.category}
                                        onChange={(e) =>
                                          setEditDraft({ ...editDraft, category: e.target.value })
                                        }
                                        className="w-full appearance-none pl-3 pr-7 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 cursor-pointer"
                                      >
                                        {categoryOptions.map((c) => (
                                          <option key={c} value={c} className="bg-white dark:bg-[#0d141d]">
                                            {c}
                                          </option>
                                        ))}
                                        <option value="__CUSTOM__" className="bg-white dark:bg-[#0d141d]">
                                          Eigene Kategorie...
                                        </option>
                                      </select>
                                      <ChevronDown
                                        className="pointer-events-none w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-2 top-1/2 -translate-y-1/2"
                                        aria-hidden="true"
                                      />
                                    </div>

                                    {editDraft.category === "__CUSTOM__" && (
                                      <input
                                        type="text"
                                        name="editItemCustomCategory"
                                        aria-label="Neuer Kategoriename"
                                        value={editCustomCategory}
                                        onChange={(e) => setEditCustomCategory(e.target.value)}
                                        placeholder="Name der neuen Kategorie"
                                        className="sm:col-span-12 px-3 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                                      />
                                    )}

                                    <div className="sm:col-span-4 relative">
                                      <select
                                        name="editItemQuantityRule"
                                        aria-label="Mengenregel bearbeiten"
                                        value={editDraft.quantityRule}
                                        onChange={(e) =>
                                          setEditDraft({
                                            ...editDraft,
                                            quantityRule: e.target.value as QuantityRule,
                                          })
                                        }
                                        className="w-full appearance-none pl-2.5 pr-7 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs cursor-pointer"
                                      >
                                        <option value="FIXED">{QUANTITY_RULE_LABELS.FIXED}</option>
                                        <option value="LAUNDRY">{QUANTITY_RULE_LABELS.LAUNDRY}</option>
                                        <option value="SHIRT">{QUANTITY_RULE_LABELS.SHIRT}</option>
                                      </select>
                                      <ChevronDown
                                        className="pointer-events-none w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-2 top-1/2 -translate-y-1/2"
                                        aria-hidden="true"
                                      />
                                    </div>

                                    <input
                                      type="number"
                                      name="editItemAmount"
                                      min={1}
                                      max={999}
                                      disabled={editDraft.quantityRule !== "FIXED"}
                                      aria-label="Menge bearbeiten"
                                      value={editDraft.quantityRule === "FIXED" ? editDraft.amount : 1}
                                      onChange={(e) =>
                                        setEditDraft({
                                          ...editDraft,
                                          amount: Math.max(
                                            1,
                                            Math.min(999, parseInt(e.target.value, 10) || 1)
                                          ),
                                        })
                                      }
                                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs font-mono tabular-nums disabled:opacity-50"
                                    />

                                    <input
                                      type="text"
                                      name="editItemUnit"
                                      aria-label="Einheit bearbeiten"
                                      value={editDraft.unit}
                                      onChange={(e) =>
                                        setEditDraft({ ...editDraft, unit: e.target.value })
                                      }
                                      placeholder="Einheit"
                                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs"
                                    />

                                    <div className="sm:col-span-4 relative">
                                      <select
                                        name="editItemLuggageType"
                                        aria-label="Gepäckart bearbeiten"
                                        value={editDraft.luggageType}
                                        onChange={(e) =>
                                          setEditDraft({
                                            ...editDraft,
                                            luggageType: e.target.value as LuggageType | "",
                                          })
                                        }
                                        className="w-full appearance-none pl-2.5 pr-7 py-1.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 text-xs cursor-pointer"
                                      >
                                        <option value="">Kein Gepäck-Tag</option>
                                        <option value="CHECKED_LUGGAGE">
                                          {LUGGAGE_LABELS.CHECKED_LUGGAGE}
                                        </option>
                                        <option value="HAND_LUGGAGE">
                                          {LUGGAGE_LABELS.HAND_LUGGAGE}
                                        </option>
                                        <option value="ON_BODY">{LUGGAGE_LABELS.ON_BODY}</option>
                                      </select>
                                      <ChevronDown
                                        className="pointer-events-none w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute right-2 top-1/2 -translate-y-1/2"
                                        aria-hidden="true"
                                      />
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      aria-pressed={editDraft.isShared}
                                      onClick={() =>
                                        setEditDraft({
                                          ...editDraft,
                                          isShared: !editDraft.isShared,
                                        })
                                      }
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                        editDraft.isShared
                                          ? "bg-amber-50 dark:bg-amber-500/15 border-amber-500/35 text-amber-800 dark:text-amber-300"
                                          : "bg-white dark:bg-[#0d141d] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-400"
                                      }`}
                                    >
                                      <Users className="w-3 h-3" aria-hidden="true" />
                                      <span>{editDraft.isShared ? "Gemeinschaft" : "Pro Person"}</span>
                                    </button>

                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingLocalId(null)
                                          setEditDraft(null)
                                        }}
                                        className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg cursor-pointer"
                                      >
                                        Abbrechen
                                      </button>
                                      <button
                                        type="button"
                                        onClick={commitInlineEdit}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:text-brand-300 bg-brand-500/15 hover:bg-brand-500/25 rounded-lg cursor-pointer"
                                      >
                                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Übernehmen</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )
                            }

                            return (
                              <div
                                key={item.localId}
                                className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-[#0d141d]"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-medium text-slate-800 dark:text-slate-100 break-words">
                                    {item.title}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300">
                                      {item.quantityRule === "FIXED"
                                        ? `${item.amount}x${item.unit ? ` ${item.unit}` : ""}`
                                        : QUANTITY_RULE_LABELS[item.quantityRule]}
                                    </span>
                                    <span
                                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                                        item.isShared
                                          ? "bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                          : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400"
                                      }`}
                                    >
                                      {item.isShared ? "Gemeinschaft" : "Pro Person"}
                                    </span>
                                    {item.luggageType && (
                                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300">
                                        {LUGGAGE_LABELS[item.luggageType]}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                                  <button
                                    type="button"
                                    onClick={() => startInlineEdit(item)}
                                    aria-label={`${item.title} bearbeiten`}
                                    className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-colors cursor-pointer"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveItem(item.localId)}
                                    aria-label={`${item.title} entfernen`}
                                    className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer (2nd-level modal standard) */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 shrink-0">
              <div>
                {moduleToEdit?.isSystem && moduleToEdit.isCustomized && onReset && (
                  <button
                    type="button"
                    onClick={() => setIsResetConfirmOpen(true)}
                    disabled={isSaving || isResetting}
                    aria-label="Auf Standard zurücksetzen"
                    title="Auf Standard zurücksetzen"
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 min-h-[40px] sm:min-h-0 text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Auf Standard zurücksetzen</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-0 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg font-medium transition-colors cursor-pointer text-sm whitespace-nowrap"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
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

      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Standard-Modul zurücksetzen?"
        description={`Möchtest du "${moduleToEdit?.name}" auf den mitgelieferten Werkstandard zurücksetzen? Alle eigenen Änderungen an diesem Modul werden entfernt.`}
        confirmLabel="Zurücksetzen"
        isPending={isResetting}
        onConfirm={handleConfirmReset}
        onClose={() => setIsResetConfirmOpen(false)}
      />
    </>
  )
}
