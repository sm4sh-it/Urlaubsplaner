"use client"

import React, { useState, useMemo, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  Plane,
  Wallet,
  Copy,
  Printer,
  RotateCcw,
  Edit2,
  Trash2,
  BookmarkPlus,
  Search,
  ChevronDown,
  Plus,
  Check,
  ShoppingBag,
  Hand,
  AlertTriangle,
  Backpack,
  Luggage,
  Shirt,
  Users,
  Eye,
  EyeOff,
  FilePlus2,
  MoreHorizontal,
} from "lucide-react"
import {
  LuggageType,
  PackingCategory,
  PackingItem,
  PackingParticipant,
  PackingTemplate,
  Profile,
  Trip,
  TripPackingList,
} from "@/types"
import {
  LUGGAGE_LABELS,
  PackingFilterMode,
  PackingGroupBy,
  calculatePackingStats,
  filterPackingItems,
  getFlightWarning,
  groupPackingItemsByLuggage,
  hasFlightTransport,
} from "@/lib/packingUtils"
import { buildWhatsAppPackingText } from "@/lib/packingExportUtils"
import { copyToClipboard } from "@/lib/budgetUtils"
import {
  addPackingItem,
  assignPackingItem,
  deletePackingCategory,
  deletePackingItem,
  deletePackingList,
  duplicatePackingList,
  resetAllPackingChecks,
  togglePackingItemNeedsPurchase,
  togglePackingItemPacked,
} from "@/app/actions/packingActions"
import Avatar from "@/components/ui/Avatar"
import EmptyState from "@/components/ui/EmptyState"
import CreatePackingListModal from "./CreatePackingListModal"
import PackingItemModal from "./PackingItemModal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import {
  AddCategoryModal,
  ManageParticipantsModal,
  SaveTemplateModal,
} from "./PackingManageModals"
import { useStore } from "@/store/useStore"

const ACTIVE_PROFILE_STORAGE_KEY = "urlaubsplaner_active_packing_profile"
const PACKING_GROUP_BY_STORAGE_KEY = "urlaubsplaner_packing_group_by"

const LUGGAGE_META: Record<
  LuggageType,
  {
    icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>
    label: string
    hint: string
  }
> = {
  HAND_LUGGAGE: { icon: Backpack, label: LUGGAGE_LABELS.HAND_LUGGAGE, hint: "Handgepäck" },
  CHECKED_LUGGAGE: { icon: Luggage, label: LUGGAGE_LABELS.CHECKED_LUGGAGE, hint: "Koffer / Aufgabegepäck" },
  ON_BODY: { icon: Shirt, label: LUGGAGE_LABELS.ON_BODY, hint: "Am Körper" },
}

interface PackingDetailViewProps {
  initialList: TripPackingList
  allProfiles: Profile[]
  allTrips: Trip[]
  templates: PackingTemplate[]
}

export default function PackingDetailView({
  initialList,
  allProfiles,
  allTrips,
  templates,
}: PackingDetailViewProps) {
  const router = useRouter()
  const [list, setList] = useState<TripPackingList>(initialList)
  const [selectedParticipantId, setSelectedParticipantId] = useState<string>("ALL")
  const [filterMode, setFilterMode] = useState<PackingFilterMode>("all")
  const [groupBy, setGroupBy] = useState<PackingGroupBy>("category")
  const [searchQuery, setSearchQuery] = useState("")
  const [hidePacked, setHidePacked] = useState(false)
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({})
  const [collapsedLuggageGroups, setCollapsedLuggageGroups] = useState<Record<string, boolean>>({})
  const [quickAddText, setQuickAddText] = useState<Record<string, string>>({})
  const [quickAddShared, setQuickAddShared] = useState<Record<string, boolean>>({})
  const [openAssigneeMenuId, setOpenAssigneeMenuId] = useState<string | null>(null)
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false)
  const [openBadgeTipKey, setOpenBadgeTipKey] = useState<string | null>(null)
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false)
  const [isActionBusy, setIsActionBusy] = useState(false)

  // Modals
  const [isEditListOpen, setIsEditListOpen] = useState(false)
  const [isItemModalOpen, setIsItemModalOpen] = useState(false)
  const [itemToEdit, setItemToEdit] = useState<PackingItem | null>(null)
  const [defaultCategoryId, setDefaultCategoryId] = useState<string | undefined>(undefined)
  const [defaultLuggageType, setDefaultLuggageType] = useState<LuggageType | "">("")
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false)
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false)
  const [isSaveTemplateOpen, setIsSaveTemplateOpen] = useState(false)
  const [confirmAction, setConfirmAction] = useState<
    | { type: "deleteList" }
    | { type: "resetChecks" }
    | { type: "deleteCategory"; category: PackingCategory }
    | null
  >(null)

  useEffect(() => {
    setList(initialList)
  }, [initialList])

  // Restore last selected packing profile per device from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY)
      if (!saved || saved === "ALL") return
      const match = initialList.participants.find(
        (p) => p.profileId === saved || p.id === saved
      )
      if (match) {
        setSelectedParticipantId(match.id)
      }
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, [initialList.participants])

  // Restore last selected packing grouping per device from localStorage
  useEffect(() => {
    try {
      const savedGroupBy = window.localStorage.getItem(PACKING_GROUP_BY_STORAGE_KEY)
      if (savedGroupBy === "category" || savedGroupBy === "luggage") {
        setGroupBy(savedGroupBy)
      }
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, [])

  const selectGroupBy = (next: PackingGroupBy) => {
    setGroupBy(next)
    try {
      window.localStorage.setItem(PACKING_GROUP_BY_STORAGE_KEY, next)
    } catch {
      // Ignore storage access errors
    }
  }

  // Close assignee popover on outside click / Escape
  useEffect(() => {
    if (!openAssigneeMenuId) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAssigneeMenuId(null)
    }
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-assignee-menu]")) {
        setOpenAssigneeMenuId(null)
      }
    }
    window.addEventListener("keydown", handleKey)
    document.addEventListener("mousedown", handleClick)
    return () => {
      window.removeEventListener("keydown", handleKey)
      document.removeEventListener("mousedown", handleClick)
    }
  }, [openAssigneeMenuId])

  // Close overflow "Mehr" menu on outside click / Escape
  useEffect(() => {
    if (!isMoreMenuOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMoreMenuOpen(false)
    }
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-more-menu]")) {
        setIsMoreMenuOpen(false)
      }
    }
    window.addEventListener("keydown", handleKey)
    document.addEventListener("mousedown", handleClick)
    return () => {
      window.removeEventListener("keydown", handleKey)
      document.removeEventListener("mousedown", handleClick)
    }
  }, [isMoreMenuOpen])

  // Close compact badge info popover on outside click / Escape
  useEffect(() => {
    if (!openBadgeTipKey) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenBadgeTipKey(null)
    }
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest("[data-badge-tip]")) {
        setOpenBadgeTipKey(null)
      }
    }
    window.addEventListener("keydown", handleKey)
    document.addEventListener("mousedown", handleClick)
    return () => {
      window.removeEventListener("keydown", handleKey)
      document.removeEventListener("mousedown", handleClick)
    }
  }, [openBadgeTipKey])

  const selectParticipant = (participantId: string) => {
    setSelectedParticipantId(participantId)
    try {
      if (participantId === "ALL") {
        window.localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, "ALL")
      } else {
        const p = list.participants.find((x) => x.id === participantId)
        window.localStorage.setItem(
          ACTIVE_PROFILE_STORAGE_KEY,
          p?.profileId || participantId
        )
      }
    } catch {
      // Ignore storage access errors
    }
  }

  const isFlight = useMemo(() => hasFlightTransport(list.transport), [list.transport])
  const stats = useMemo(() => calculatePackingStats(list.items), [list.items])

  const filteredItems = useMemo(
    () =>
      filterPackingItems(list.items, {
        participantId: selectedParticipantId,
        mode: filterMode,
        searchQuery,
        hidePacked,
      }),
    [list.items, selectedParticipantId, filterMode, searchQuery, hidePacked]
  )

  const participantById = useMemo(
    () => new Map(list.participants.map((p) => [p.id, p])),
    [list.participants]
  )

  const categoryNameById = useMemo(
    () => new Map(list.categories.map((c) => [c.id, c.name])),
    [list.categories]
  )

  const selectedParticipant =
    selectedParticipantId !== "ALL"
      ? participantById.get(selectedParticipantId) ?? null
      : null

  const activePersonStats = useMemo(() => {
    if (selectedParticipantId === "ALL") return null
    return calculatePackingStats(
      list.items.filter((i) => i.assigneeId === selectedParticipantId)
    )
  }, [list.items, selectedParticipantId])

  const scopedAllItems = useMemo(() => {
    if (selectedParticipantId !== "ALL" && filterMode !== "unassigned") {
      return list.items.filter((i) => i.assigneeId === selectedParticipantId)
    }
    return list.items
  }, [list.items, selectedParticipantId, filterMode])

  const visibleLuggageGroups = useMemo(
    () =>
      groupPackingItemsByLuggage({
        filteredItems,
        scopedItems: scopedAllItems,
        sortPackedToBottom: true,
      }),
    [filteredItems, scopedAllItems]
  )

  const printLuggageGroups = useMemo(
    () =>
      groupPackingItemsByLuggage({
        filteredItems,
        scopedItems: scopedAllItems,
        sortPackedToBottom: false,
      }),
    [filteredItems, scopedAllItems]
  )

  const printPackedCount = useMemo(
    () => filteredItems.filter((item) => item.isPacked).length,
    [filteredItems]
  )

  const printMetaParts = useMemo(() => {
    const parts: string[] = []
    if (list.startDate) {
      parts.push(
        list.endDate && list.endDate !== list.startDate
          ? `${list.startDate} bis ${list.endDate}`
          : list.startDate
      )
    }
    if (list.trip?.title) parts.push(`Reise: ${list.trip.title}`)
    if (list.transport) parts.push(`Transport: ${list.transport}`)
    if (selectedParticipant) parts.push(`Person: ${selectedParticipant.name}`)
    if (filterMode === "shared") parts.push("Filter: Gemeinschaft")
    else if (filterMode === "unassigned") parts.push("Filter: Unzugewiesen")
    else if (filterMode === "purchase") parts.push("Filter: Noch besorgen")
    if (searchQuery.trim()) parts.push(`Suche: "${searchQuery.trim()}"`)
    if (hidePacked) parts.push("Ohne gepackte")
    return parts
  }, [list.startDate, list.endDate, list.trip, list.transport, selectedParticipant, filterMode, searchQuery, hidePacked])

  const visibleCategories = useMemo(() => {
    const hasFilter =
      searchQuery.trim() !== "" ||
      hidePacked ||
      filterMode !== "all" ||
      selectedParticipantId !== "ALL"

    return list.categories
      .map((category) => {
        const itemsInCat = filteredItems
          .filter((i) => i.categoryId === category.id)
          .sort((a, b) => Number(a.isPacked) - Number(b.isPacked) || a.order - b.order)
        const scopedCatItems =
          selectedParticipantId !== "ALL" && filterMode !== "unassigned"
            ? list.items.filter(
                (i) =>
                  i.categoryId === category.id &&
                  i.assigneeId === selectedParticipantId
              )
            : list.items.filter((i) => i.categoryId === category.id)
        const packedInCat = scopedCatItems.filter((i) => i.isPacked).length
        return {
          category,
          items: itemsInCat,
          totalCount: scopedCatItems.length,
          packedCount: packedInCat,
        }
      })
      .filter((entry) => (hasFilter ? entry.items.length > 0 : true))
  }, [
    list.categories,
    list.items,
    filteredItems,
    searchQuery,
    hidePacked,
    filterMode,
    selectedParticipantId,
  ])

  const handleTogglePacked = async (item: PackingItem) => {
    const nextPacked = !item.isPacked
    const prevItems = list.items
    setList((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === item.id
          ? {
              ...i,
              isPacked: nextPacked,
              needsPurchase: nextPacked ? false : i.needsPurchase,
            }
          : i
      ),
    }))

    const res = await togglePackingItemPacked(item.id, list.id, nextPacked)
    if (!res.success) {
      setList((prev) => ({ ...prev, items: prevItems }))
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Speichern",
        description: res.error || "Packstatus konnte nicht geändert werden.",
      })
    }
  }

  const handleTogglePurchase = async (item: PackingItem) => {
    const nextPurchase = !item.needsPurchase
    const prevItems = list.items
    setList((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === item.id
          ? {
              ...i,
              needsPurchase: nextPurchase,
              isPacked: nextPurchase ? false : i.isPacked,
            }
          : i
      ),
    }))

    const res = await togglePackingItemNeedsPurchase(item.id, list.id, nextPurchase)
    if (!res.success) {
      setList((prev) => ({ ...prev, items: prevItems }))
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Speichern",
        description: res.error || "Einkaufsstatus konnte nicht geändert werden.",
      })
    }
  }

  const handleAssign = async (item: PackingItem, assigneeId: string | null) => {
    setOpenAssigneeMenuId(null)
    const prevItems = list.items
    const assignee = assigneeId ? participantById.get(assigneeId) ?? null : null
    setList((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === item.id ? { ...i, assigneeId, assignee } : i
      ),
    }))

    const res = await assignPackingItem(item.id, list.id, assigneeId)
    if (!res.success) {
      setList((prev) => ({ ...prev, items: prevItems }))
      useStore.getState().addToast({
        type: "error",
        title: "Zuweisung fehlgeschlagen",
        description: res.error || "Person konnte nicht zugewiesen werden.",
      })
    } else if (assignee) {
      useStore.getState().addToast({
        type: "success",
        title: "Zugewiesen",
        description: `${item.title} wird von ${assignee.name} mitgebracht.`,
      })
    }
  }

  const handleDeleteItem = async (item: PackingItem) => {
    const prevItems = list.items
    setList((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== item.id),
    }))

    const res = await deletePackingItem(item.id, list.id)
    if (!res.success) {
      setList((prev) => ({ ...prev, items: prevItems }))
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Löschen",
        description: res.error || "Gegenstand konnte nicht entfernt werden.",
      })
    }
  }

  const handleQuickAdd = async (categoryId: string, e: React.FormEvent) => {
    e.preventDefault()
    const raw = (quickAddText[categoryId] ?? "").trim()
    if (!raw) return

    const defaultIsShared =
      quickAddShared[categoryId] ??
      (filterMode === "shared" || filterMode === "unassigned")
    const defaultAssigneeId =
      defaultIsShared
        ? null
        : selectedParticipantId !== "ALL"
        ? selectedParticipantId
        : null

    const res = await addPackingItem(list.id, {
      categoryId,
      title: raw,
      amount: 1,
      isShared: defaultIsShared,
      assigneeId: defaultAssigneeId,
      needsPurchase: filterMode === "purchase",
    })

    if (!res.success || !res.data) {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Anlegen",
        description: res.error || "Gegenstand konnte nicht erstellt werden.",
      })
      return
    }

    const newItem: PackingItem = {
      ...res.data,
      createdAt:
        res.data.createdAt instanceof Date
          ? res.data.createdAt.toISOString()
          : res.data.createdAt,
      updatedAt:
        res.data.updatedAt instanceof Date
          ? res.data.updatedAt.toISOString()
          : res.data.updatedAt,
    } as PackingItem

    setList((prev) => ({ ...prev, items: [...prev.items, newItem] }))
    setQuickAddText((prev) => ({ ...prev, [categoryId]: "" }))
  }

  const handleCopyWhatsApp = async () => {
    const exportMode =
      filterMode === "purchase"
        ? "purchase"
        : filterMode === "all" && selectedParticipantId === "ALL"
        ? "shared"
        : filterMode === "shared" || filterMode === "unassigned"
        ? "shared"
        : "all"

    const text = buildWhatsAppPackingText(list, exportMode)
    const ok = await copyToClipboard(text)
    if (ok) {
      setCopiedWhatsApp(true)
      useStore.getState().addToast({
        type: "info",
        title: "Für WhatsApp kopiert",
        description: "Die Packlisten-Zusammenfassung liegt in der Zwischenablage.",
      })
      setTimeout(() => setCopiedWhatsApp(false), 2500)
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Kopieren fehlgeschlagen",
        description: "Zugriff auf die Zwischenablage wurde blockiert.",
      })
    }
  }

  const handleDuplicate = async () => {
    setIsActionBusy(true)
    const res = await duplicatePackingList(list.id)
    setIsActionBusy(false)

    if (res.success && res.data?.id) {
      useStore.getState().addToast({
        type: "success",
        title: "Packliste dupliziert",
        description: "Eine Kopie ohne gesetzte Haken wurde erstellt.",
      })
      router.push(`/packing/${res.data.id}`)
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Duplizieren",
        description: res.error || "Kopie konnte nicht erstellt werden.",
      })
    }
  }

  const handleConfirmAction = async () => {
    if (!confirmAction) return
    setIsActionBusy(true)

    if (confirmAction.type === "deleteList") {
      const res = await deletePackingList(list.id)
      setIsActionBusy(false)
      if (res.success) {
        useStore.getState().addToast({
          type: "info",
          title: "Packliste gelöscht",
          description: `"${list.title}" wurde entfernt.`,
        })
        router.push("/packing")
      } else {
        useStore.getState().addToast({
          type: "error",
          title: "Fehler beim Löschen",
          description: res.error || "Packliste konnte nicht gelöscht werden.",
        })
      }
    } else if (confirmAction.type === "resetChecks") {
      const res = await resetAllPackingChecks(list.id)
      setIsActionBusy(false)
      if (res.success) {
        setList((prev) => ({
          ...prev,
          items: prev.items.map((i) => ({ ...i, isPacked: false })),
        }))
        useStore.getState().addToast({
          type: "success",
          title: "Haken zurückgesetzt",
          description: "Alle Gegenstände sind wieder offen (ideal für die Rückreise).",
        })
      } else {
        useStore.getState().addToast({
          type: "error",
          title: "Fehler",
          description: res.error || "Haken konnten nicht zurückgesetzt werden.",
        })
      }
    } else if (confirmAction.type === "deleteCategory") {
      const catId = confirmAction.category.id
      const res = await deletePackingCategory(catId, list.id)
      setIsActionBusy(false)
      if (res.success) {
        setList((prev) => ({
          ...prev,
          categories: prev.categories.filter((c) => c.id !== catId),
          items: prev.items.filter((i) => i.categoryId !== catId),
        }))
        useStore.getState().addToast({
          type: "info",
          title: "Kategorie entfernt",
          description: `"${confirmAction.category.name}" wurde gelöscht.`,
        })
      } else {
        useStore.getState().addToast({
          type: "error",
          title: "Fehler",
          description: res.error || "Kategorie konnte nicht gelöscht werden.",
        })
      }
    }

    setConfirmAction(null)
  }

  const renderItemRow = (
    item: PackingItem,
    opts: { showLuggageBadge: boolean; categoryLabel?: string }
  ) => {
    const flightWarning = getFlightWarning(item, isFlight)
    const assignee = item.assigneeId
      ? participantById.get(item.assigneeId) ?? item.assignee ?? null
      : null
    const luggageMeta = item.luggageType
      ? LUGGAGE_META[item.luggageType as LuggageType]
      : null
    const LuggageIcon = luggageMeta?.icon
    const showMenu = openAssigneeMenuId === item.id

    return (
      <li
        key={item.id}
        className={`print-row px-3 sm:px-5 py-1.5 sm:py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-1 transition-colors ${
          item.isPacked ? "bg-emerald-500/[0.03] dark:bg-emerald-500/[0.04]" : ""
        }`}
      >
        {/* Left: Checkbox + Title + Badges */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-[165px] flex-1">
          <button
            type="button"
            onClick={() => handleTogglePacked(item)}
            aria-label={
              item.isPacked
                ? `${item.title} als offen markieren`
                : `${item.title} als gepackt markieren`
            }
            aria-pressed={item.isPacked}
            className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] -ml-2 sm:-ml-1 flex items-center justify-center rounded-xl cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60"
          >
            <span
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                item.isPacked
                  ? "bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white"
                  : "border-slate-300 dark:border-slate-600 bg-white dark:bg-[#070c12]"
              }`}
            >
              {item.isPacked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
            </span>
          </button>

          <div className="min-w-0 flex-1 py-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-sm font-medium ${
                  item.isPacked
                    ? "line-through text-slate-500 dark:text-slate-400"
                    : "text-slate-800 dark:text-slate-100"
                }`}
              >
                {item.title}
              </span>

              {item.isShared && filterMode === "all" && (
                <span className="relative inline-flex" data-badge-tip>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenBadgeTipKey((prev) =>
                        prev === `${item.id}:shared` ? null : `${item.id}:shared`
                      )
                    }
                    title="Gemeinschafts-Gegenstand"
                    aria-label="Gemeinschafts-Gegenstand"
                    aria-expanded={openBadgeTipKey === `${item.id}:shared`}
                    className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-1 sm:py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-brand-500/10 text-brand-700 dark:text-brand-300 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 sm:w-3 sm:h-3 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Gemeinschaft</span>
                  </button>
                  {openBadgeTipKey === `${item.id}:shared` && (
                    <span
                      role="tooltip"
                      className="absolute bottom-full left-0 mb-1.5 z-40 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg pointer-events-none"
                    >
                      Gemeinschaft
                    </span>
                  )}
                </span>
              )}

              {opts.showLuggageBadge && luggageMeta && LuggageIcon && (
                <span className="relative inline-flex" data-badge-tip>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenBadgeTipKey((prev) =>
                        prev === `${item.id}:luggage` ? null : `${item.id}:luggage`
                      )
                    }
                    title={luggageMeta.hint}
                    aria-label={luggageMeta.hint}
                    aria-expanded={openBadgeTipKey === `${item.id}:luggage`}
                    className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-1 sm:py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <LuggageIcon className="w-3.5 h-3.5 sm:w-3 sm:h-3 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{luggageMeta.label}</span>
                  </button>
                  {openBadgeTipKey === `${item.id}:luggage` && (
                    <span
                      role="tooltip"
                      className="absolute bottom-full left-0 mb-1.5 z-40 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg pointer-events-none"
                    >
                      {luggageMeta.hint}
                    </span>
                  )}
                </span>
              )}

              {opts.categoryLabel && (
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                  {opts.categoryLabel}
                </span>
              )}

              {item.needsPurchase && (
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#ea580c]/10 dark:bg-[#ff9f43]/15 text-[#c2410c] dark:text-[#ff9f43]">
                  <ShoppingBag className="w-3 h-3" aria-hidden="true" />
                  Besorgen
                </span>
              )}

              {flightWarning && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-500/10 text-[#b91c1c] dark:text-[#ef4444]">
                  <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                  {flightWarning}
                </span>
              )}
            </div>

            {item.notes && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {item.notes}
              </p>
            )}
          </div>
        </div>

        {/* Right: Read-only amount + Besorgen icon + Assignee/Take Over + Edit */}
        <div className="no-print flex items-center justify-end gap-1.5 ml-auto shrink-0">
          <span
            title={item.unit ? `${item.amount} ${item.unit}` : `${item.amount}x`}
            className="inline-flex items-center justify-center px-2 h-7 rounded-lg text-xs font-mono font-semibold bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-200 min-w-[2.25rem] whitespace-nowrap"
          >
            {item.amount}x
            {item.unit && (
              <span className="hidden xl:inline font-sans font-normal text-slate-500 dark:text-slate-400 ml-1">
                {item.unit}
              </span>
            )}
          </span>

          {/* Besorgen / Gekauft Toggle */}
          <button
            type="button"
            onClick={() => handleTogglePurchase(item)}
            aria-label={
              item.needsPurchase
                ? `${item.title} als gekauft markieren`
                : `${item.title} auf Einkaufsliste setzen`
            }
            title={item.needsPurchase ? "Als gekauft markieren" : "Noch besorgen"}
            className={`inline-flex items-center justify-center gap-1 h-9 sm:h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              item.needsPurchase
                ? "px-2 bg-[#ea580c]/15 dark:bg-[#ff9f43]/20 border border-[#ea580c]/40 dark:border-[#ff9f43]/40 text-[#c2410c] dark:text-[#ff9f43]"
                : "w-9 sm:w-8 text-slate-500 dark:text-slate-400 hover:text-[#c2410c] dark:hover:text-[#ff9f43] hover:bg-slate-100 dark:hover:bg-white/10"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            {filterMode === "purchase" && item.needsPurchase && <span>Gekauft</span>}
          </button>

          {/* Assignee / Take Over (hide redundant self-chip when filtered to one person) */}
          {(item.isShared && !assignee) ||
          selectedParticipantId === "ALL" ||
          assignee?.id !== selectedParticipantId ? (
            <div className="relative" data-assignee-menu>
              {item.isShared && !assignee ? (
                <button
                  type="button"
                  onClick={() => {
                    if (selectedParticipantId !== "ALL") {
                      handleAssign(item, selectedParticipantId)
                    } else {
                      setOpenAssigneeMenuId(showMenu ? null : item.id)
                    }
                  }}
                  title="Übernehmen"
                  aria-label={`${item.title} übernehmen`}
                  className="inline-flex items-center justify-center gap-1.5 w-9 sm:w-auto sm:px-2.5 h-9 sm:h-8 rounded-lg text-xs font-semibold bg-[#eab308]/15 dark:bg-[#facc15]/15 border border-[#eab308]/40 dark:border-[#facc15]/30 text-[#854d0e] dark:text-[#fde047] hover:bg-[#eab308]/25 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Hand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Übernehmen</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenAssigneeMenuId(showMenu ? null : item.id)}
                  aria-label={`Zuweisung für ${item.title} ändern`}
                  className="inline-flex items-center gap-1.5 px-2 h-9 sm:h-8 rounded-lg text-xs font-semibold bg-slate-50/80 dark:bg-[#070c12]/60 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-brand-500/40 transition-colors cursor-pointer"
                >
                  {assignee ? (
                    <>
                      <Avatar name={assignee.name} color={assignee.color} size="xs" />
                      <span className="max-w-[140px] truncate hidden sm:inline">
                        {assignee.name}
                      </span>
                    </>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">Offen</span>
                  )}
                </button>
              )}

              {showMenu && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-48 bg-white/95 dark:bg-[#0d141d]/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl p-1.5 shadow-xl z-40"
                >
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Zuweisen / Übernehmen
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleAssign(item, null)}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Unzugewiesen lassen
                  </button>
                  {list.participants.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleAssign(item, p.id)}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Avatar name={p.name} color={p.color} size="xs" />
                      <span className="truncate">{p.name}</span>
                      {item.assigneeId === p.id && (
                        <Check
                          className="w-3.5 h-3.5 text-brand-500 ml-auto"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => {
              setItemToEdit(item)
              setDefaultCategoryId(item.categoryId)
              setDefaultLuggageType("")
              setIsItemModalOpen(true)
            }}
            aria-label={`${item.title} bearbeiten`}
            className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </li>
    )
  }

  return (
    <div
      className="packing-print-root w-full max-w-[1600px] mx-auto p-4 sm:p-6 md:p-8 pt-4 sm:pt-6 md:pt-8 pb-24 md:pb-28 flex flex-col gap-4 sm:gap-6 animate-in fade-in duration-300"
    >
      {/* Header */}
      <div className="print:hidden flex flex-col gap-2.5 sm:gap-3 pb-3 sm:pb-4 border-b border-slate-200/80 dark:border-white/10">
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <Link
            href="/packing"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors py-1 whitespace-nowrap self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Zurück zu den Packlisten</span>
          </Link>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="btn-glass flex-1 xs:flex-initial justify-center shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 min-h-[44px] sm:min-h-[38px]"
            >
              {copiedWhatsApp ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-brand-500 shrink-0" aria-hidden="true" />
              )}
              <span>
                {copiedWhatsApp ? (
                  "Kopiert"
                ) : (
                  <>
                    WhatsApp<span className="hidden xs:inline"> kopieren</span>
                  </>
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditListOpen(true)}
              className="btn-glass flex-1 xs:flex-initial justify-center shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 min-h-[44px] sm:min-h-[38px]"
            >
              <Edit2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Bearbeiten</span>
            </button>

            <div className="relative shrink-0 ml-auto xs:ml-0" data-more-menu>
              <button
                type="button"
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                aria-expanded={isMoreMenuOpen}
                aria-haspopup="menu"
                aria-label="Weitere Aktionen"
                className="btn-glass whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-0"
              >
                <MoreHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden xs:inline">Mehr</span>
              </button>

              {isMoreMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-56 rounded-2xl p-2 bg-white/95 dark:bg-[#0d141d]/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-xl z-40 flex flex-col gap-0.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMoreMenuOpen(false)
                      window.print()
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 sm:py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer text-left"
                  >
                    <Printer className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
                    <span>Drucken</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    disabled={isActionBusy}
                    onClick={() => {
                      setIsMoreMenuOpen(false)
                      handleDuplicate()
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 sm:py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer text-left disabled:opacity-50"
                  >
                    <FilePlus2 className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
                    <span>Duplizieren</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMoreMenuOpen(false)
                      setIsSaveTemplateOpen(true)
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 sm:py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer text-left"
                  >
                    <BookmarkPlus className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
                    <span>Als Vorlage</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMoreMenuOpen(false)
                      setConfirmAction({ type: "resetChecks" })
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 sm:py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer text-left"
                  >
                    <RotateCcw className="w-4 h-4 text-brand-500 shrink-0" aria-hidden="true" />
                    <span>Haken zurücksetzen</span>
                  </button>

                  <div className="my-1 border-t border-slate-100 dark:border-white/10" role="separator" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMoreMenuOpen(false)
                      setConfirmAction({ type: "deleteList" })
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 sm:py-2 min-h-[40px] sm:min-h-0 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer text-left"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Packliste löschen</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-0.5 sm:mt-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            {list.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {list.startDate && (
              <span className="flex items-center gap-1 font-mono tabular-nums">
                <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                {list.startDate}
                {list.endDate && list.endDate !== list.startDate ? ` bis ${list.endDate}` : ""}
              </span>
            )}
            {list.trip && (
              <>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 font-medium">
                  <Plane className="w-3.5 h-3.5 text-brand-500" aria-hidden="true" />
                  Reise: {list.trip.title}
                </span>
                <Link
                  href={
                    list.trip.budgetRel?.id
                      ? `/budget/${list.trip.budgetRel.id}`
                      : `/budget?newForTrip=${list.trip.id}`
                  }
                  className="no-print inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-brand-600 dark:text-brand-400 hover:bg-brand-500/10 font-semibold transition-colors"
                >
                  <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{list.trip.budgetRel?.id ? "Zum Budget" : "Budget anlegen"}</span>
                </Link>
              </>
            )}
            {list.transport && (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Transport: {list.transport}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* KPI & Progress Banner */}
      <div className="print:hidden grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="print-card bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-3 sm:p-5 shadow-xs flex flex-col justify-between min-w-0">
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            {selectedParticipant
              ? `Packfortschritt (${selectedParticipant.name})`
              : "Packfortschritt"}
          </span>
          <div className="my-1 sm:my-2 flex items-baseline justify-between gap-2">
            <span className="text-lg sm:text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {(activePersonStats ?? stats).percent}%
            </span>
            <span className="text-[11px] sm:text-xs font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {(activePersonStats ?? stats).packed} / {(activePersonStats ?? stats).total}
            </span>
          </div>
          <div className="w-full h-1.5 sm:h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${(activePersonStats ?? stats).percent}%` }}
            />
          </div>
          {activePersonStats && (
            <span className="text-[10px] sm:text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1.5 sm:mt-2 truncate">
              Gesamt: {stats.packed} / {stats.total} ({stats.percent}%)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFilterMode(filterMode === "purchase" ? "all" : "purchase")}
          className={`no-print text-left bg-white dark:bg-[#161f28]/70 border rounded-xl p-3 sm:p-5 shadow-xs transition-colors cursor-pointer flex flex-col justify-between min-w-0 ${
            filterMode === "purchase"
              ? "border-[#ea580c]/60 dark:border-[#ff9f43]/60"
              : "border-slate-200 dark:border-white/10 hover:border-brand-500/40"
          }`}
        >
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            Noch besorgen
          </span>
          <span className="my-1 sm:my-2 text-lg sm:text-2xl font-bold font-mono tabular-nums text-[#c2410c] dark:text-[#ff9f43]">
            {stats.needsPurchase}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-tight truncate">
            <span className="sm:hidden">Einkaufsliste</span>
            <span className="hidden sm:inline">Klicken für Einkaufsliste</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterMode(filterMode === "unassigned" ? "all" : "unassigned")}
          className={`no-print text-left bg-white dark:bg-[#161f28]/70 border rounded-xl p-3 sm:p-5 shadow-xs transition-colors cursor-pointer flex flex-col justify-between min-w-0 ${
            filterMode === "unassigned"
              ? "border-[#ca8a04]/60 dark:border-[#facc15]/60"
              : "border-slate-200 dark:border-white/10 hover:border-brand-500/40"
          }`}
        >
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            Unzugewiesen
          </span>
          <span className="my-1 sm:my-2 text-lg sm:text-2xl font-bold font-mono tabular-nums text-[#854d0e] dark:text-[#facc15]">
            {stats.unassignedShared}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-tight truncate">
            von <span className="font-mono tabular-nums">{stats.sharedTotal}</span>{" "}
            <span className="sm:hidden">gemeinsam</span>
            <span className="hidden sm:inline">Gemeinschafts-Items</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsParticipantsOpen(true)}
          className="no-print text-left bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 hover:border-brand-500/40 rounded-xl p-3 sm:p-5 shadow-xs transition-colors cursor-pointer flex flex-col justify-between min-w-0"
        >
          <span className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
            Teilnehmer
          </span>
          <span className="my-1 sm:my-2 text-lg sm:text-2xl font-bold font-mono tabular-nums text-slate-800 dark:text-slate-100">
            {list.participants.length}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 min-w-0">
            <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-brand-500 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Profile &amp; Gäste<span className="hidden sm:inline"> verwalten</span>
            </span>
          </span>
        </button>
      </div>

      {/* Person Switcher & Filter Toolbar */}
      <div className="no-print bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-2xl p-2 sm:p-3 shadow-xs flex flex-col gap-2.5 sm:gap-3">
        {/* Person chips + Group-By Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1 ml-1">
              Person:
            </span>
            <button
              type="button"
              onClick={() => selectParticipant("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer min-h-[38px] ${
                selectedParticipantId === "ALL"
                  ? "bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300 font-bold"
                  : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/20"
              }`}
            >
              Alle
            </button>
            {list.participants.map((p) => {
              const active = selectedParticipantId === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectParticipant(p.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer min-h-[38px] ${
                    active
                      ? "bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300 font-bold"
                      : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/20"
                  }`}
                >
                  <Avatar name={p.name} color={p.color} size="xs" />
                  <span>{p.name}</span>
                </button>
              )
            })}
          </div>

          <div
            role="group"
            aria-label="Gruppierung wählen"
            className="flex items-center p-1 bg-slate-100 dark:bg-white/10 rounded-xl text-xs font-semibold shrink-0 w-full sm:w-auto"
          >
            <button
              type="button"
              aria-pressed={groupBy === "category"}
              onClick={() => selectGroupBy("category")}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap min-h-[34px] ${
                groupBy === "category"
                  ? "bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 shadow-xs font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Kategorien
            </button>
            <button
              type="button"
              aria-pressed={groupBy === "luggage"}
              onClick={() => selectGroupBy("luggage")}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap min-h-[34px] ${
                groupBy === "luggage"
                  ? "bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 shadow-xs font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              Packort
            </button>
          </div>
        </div>

        {/* Mode Segmented Control + Search + Hide Packed + Add Category */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 sm:gap-3 pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-white/10">
          <div className="grid grid-cols-4 sm:flex items-center p-1 bg-slate-100 dark:bg-white/10 rounded-xl text-xs font-semibold">
            {(
              [
                { id: "all", label: "Alle", count: null, icon: null },
                { id: "shared", label: "Gemeinschaft", count: stats.sharedTotal, icon: Users },
                { id: "unassigned", label: "Unzugewiesen", count: stats.unassignedShared, icon: Hand },
                { id: "purchase", label: "Noch besorgen", count: stats.needsPurchase, icon: ShoppingBag },
              ] as const
            ).map((tab) => {
              const TabIcon = tab.icon
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  title={tab.label}
                  aria-label={tab.count !== null ? `${tab.label} (${tab.count})` : tab.label}
                  className={`px-2 sm:px-3 py-2 rounded-lg transition-all cursor-pointer whitespace-nowrap min-h-[38px] sm:min-h-[36px] flex items-center justify-center gap-1 sm:gap-1.5 ${
                    filterMode === tab.id
                      ? "bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {TabIcon && <TabIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  {tab.id === "all" ? (
                    <span>{tab.label}</span>
                  ) : (
                    <span className="hidden sm:inline">{tab.label}</span>
                  )}
                  {tab.count !== null && (
                    <span className="font-mono tabular-nums text-[11px] opacity-80">
                      <span className="hidden sm:inline">(</span>
                      {tab.count}
                      <span className="hidden sm:inline">)</span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search
                className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                name="packingDetailSearch"
                aria-label="Gegenstände durchsuchen"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Gegenstand suchen..."
                className="w-full pl-9 pr-3 py-2 rounded-lg text-sm border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setHidePacked((v) => !v)}
              aria-pressed={hidePacked}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                hidePacked
                  ? "bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300"
                  : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/20"
              }`}
            >
              {hidePacked ? (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{hidePacked ? "Gepackte ausgeblendet" : "Gepackte ausblenden"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddCategoryOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-50/80 dark:bg-[#070c12]/60 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-brand-500/40 transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <Plus className="w-3.5 h-3.5 text-brand-500" aria-hidden="true" />
              <span>Kategorie</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category or Packort Cards (screen only) */}
      <div className="print:hidden">
        {groupBy === "luggage" ? (
          visibleLuggageGroups.length === 0 ? (
            <EmptyState
              variant="subwell"
              title="Keine passenden Einträge"
              description="Für die aktuelle Filterauswahl sind keine Gegenstände vorhanden."
              actionLabel="Filter zurücksetzen"
              onAction={() => {
                selectParticipant("ALL")
                setFilterMode("all")
                setSearchQuery("")
                setHidePacked(false)
              }}
            />
          ) : (
            <div className="flex flex-col gap-5">
              {visibleLuggageGroups.map((group) => {
                const isCollapsed = Boolean(collapsedLuggageGroups[group.key])
                return (
                  <section
                    key={group.key}
                    className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl shadow-sm"
                  >
                    <div
                      className={`section-card-head flex items-center justify-between gap-3 px-5 py-3.5 ${
                        isCollapsed
                          ? "rounded-[11px]"
                          : "rounded-t-[11px] border-b border-slate-200 dark:border-white/10"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedLuggageGroups((prev) => ({
                            ...prev,
                            [group.key]: !prev[group.key],
                          }))
                        }
                        aria-expanded={!isCollapsed}
                        className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 rounded-lg"
                      >
                        <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 truncate">
                          {group.label}
                        </h2>
                        <span className="px-2 py-0.5 rounded-md text-xs font-mono tabular-nums font-bold bg-white dark:bg-white/10 border border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-200 shrink-0">
                          {group.packedCount}/{group.totalCount}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 shrink-0 ml-auto ${
                            isCollapsed ? "-rotate-90" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setItemToEdit(null)
                            setDefaultCategoryId(list.categories[0]?.id)
                            setDefaultLuggageType(
                              group.key === "UNSPECIFIED" ? "" : group.key
                            )
                            setIsItemModalOpen(true)
                          }}
                          aria-label={`Detail-Eintrag für ${group.label} hinzufügen`}
                          title="Mit Details hinzufügen"
                          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {!isCollapsed && (
                      <ul className="divide-y divide-slate-100 dark:divide-white/5">
                        {group.items.map((item) =>
                          renderItemRow(item, {
                            showLuggageBadge: false,
                            categoryLabel: categoryNameById.get(item.categoryId),
                          })
                        )}
                      </ul>
                    )}
                  </section>
                )
              })}
            </div>
          )
        ) : visibleCategories.length === 0 ? (
          <EmptyState
            variant="subwell"
            title="Keine passenden Einträge"
            description="Für die aktuelle Filterauswahl sind keine Gegenstände vorhanden."
            actionLabel="Filter zurücksetzen"
            onAction={() => {
              selectParticipant("ALL")
              setFilterMode("all")
              setSearchQuery("")
              setHidePacked(false)
            }}
          />
        ) : (
          <div className="flex flex-col gap-5">
            {visibleCategories.map(({ category, items, totalCount, packedCount }) => {
              const isCollapsed = Boolean(collapsedCategories[category.id])
              const quickShared =
                quickAddShared[category.id] ??
                (filterMode === "shared" || filterMode === "unassigned")

              return (
                <section
                  key={category.id}
                  className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl shadow-sm"
                >
                  {/* Category Header (no icon before heading per Rule 1.1) */}
                  <div
                    className={`section-card-head flex items-center justify-between gap-3 px-5 py-3.5 ${
                      isCollapsed
                        ? "rounded-[11px]"
                        : "rounded-t-[11px] border-b border-slate-200 dark:border-white/10"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedCategories((prev) => ({
                          ...prev,
                          [category.id]: !prev[category.id],
                        }))
                      }
                      aria-expanded={!isCollapsed}
                      className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 rounded-lg"
                    >
                      <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 truncate">
                        {category.name}
                      </h2>
                      <span className="px-2 py-0.5 rounded-md text-xs font-mono tabular-nums font-bold bg-white dark:bg-white/10 border border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-200 shrink-0">
                        {packedCount}/{totalCount}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 shrink-0 ml-auto ${
                          isCollapsed ? "-rotate-90" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setItemToEdit(null)
                          setDefaultCategoryId(category.id)
                          setDefaultLuggageType("")
                          setIsItemModalOpen(true)
                        }}
                        aria-label={`Detail-Eintrag in ${category.name} hinzufügen`}
                        title="Mit Details hinzufügen"
                        className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({ type: "deleteCategory", category })
                        }
                        aria-label={`Kategorie ${category.name} löschen`}
                        title="Kategorie löschen"
                        className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <div className="flex flex-col">
                      {items.length > 0 && (
                        <ul className="divide-y divide-slate-100 dark:divide-white/5">
                          {items.map((item) =>
                            renderItemRow(item, { showLuggageBadge: true })
                          )}
                        </ul>
                      )}

                      {/* Inline Quick-Add */}
                      <form
                        onSubmit={(e) => handleQuickAdd(category.id, e)}
                        className="px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                      >
                        <input
                          type="text"
                          name={`quickAddItem_${category.id}`}
                          aria-label={`Neuen Gegenstand in ${category.name} hinzufügen`}
                          value={quickAddText[category.id] ?? ""}
                          onChange={(e) =>
                            setQuickAddText((prev) => ({
                              ...prev,
                              [category.id]: e.target.value,
                            }))
                          }
                          placeholder="Gegenstand hinzufügen (Enter)..."
                          className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-xs sm:text-sm placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setQuickAddShared((prev) => ({
                                ...prev,
                                [category.id]: !quickShared,
                              }))
                            }
                            aria-pressed={quickShared}
                            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap min-h-[38px] ${
                              quickShared
                                ? "bg-brand-500/15 border-brand-500/40 text-brand-700 dark:text-brand-300"
                                : "bg-slate-50/80 dark:bg-[#070c12]/60 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {quickShared ? "Gemeinschaft" : "Persönlich"}
                          </button>
                          <button
                            type="submit"
                            disabled={!(quickAddText[category.id] ?? "").trim()}
                            aria-label={`In ${category.name} speichern`}
                            className="px-3.5 py-2 rounded-lg btn-primary-tinted text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40 min-h-[38px]"
                          >
                            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Hinzufügen</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        )}
      </div>

      {/* Dedicated Compact A4 Print Sheet (always grouped by Packort, sorted A-Z) */}
      <div className="hidden print:block packing-print-sheet">
        <div className="packing-print-header">
          <div>
            <h1>{list.title}</h1>
            {printMetaParts.length > 0 && (
              <div style={{ fontSize: "8.5px", color: "#475569", marginTop: "2px" }}>
                {printMetaParts.join(" · ")}
              </div>
            )}
          </div>
          <div style={{ fontSize: "9px", fontFamily: "monospace", fontWeight: 700, whiteSpace: "nowrap", color: "#334155" }}>
            {printPackedCount}/{filteredItems.length} gepackt
          </div>
        </div>

        {printLuggageGroups.length === 0 ? (
          <p style={{ fontSize: "9px", color: "#64748b", margin: "8px 0" }}>
            Keine Gegenstände für die aktuelle Auswahl.
          </p>
        ) : (
          printLuggageGroups.map((group) => (
            <section key={group.key} className="packing-print-section">
              <div className="packing-print-section-head">
                <h2>{group.label}</h2>
                <span style={{ fontSize: "8.5px", fontFamily: "monospace", fontWeight: 700, color: "#475569" }}>
                  {group.packedCount}/{group.totalCount}
                </span>
              </div>
              <ul className="packing-print-list">
                {group.items.map((item) => {
                  const assignee = item.assigneeId
                    ? participantById.get(item.assigneeId) ?? item.assignee ?? null
                    : null
                  const flightWarning = getFlightWarning(item, isFlight)
                  return (
                    <li key={item.id} className="packing-print-item">
                      <span className="packing-print-check" aria-hidden="true">
                        {item.isPacked ? "✓" : ""}
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span
                          style={{
                            textDecoration: item.isPacked ? "line-through" : "none",
                            color: item.isPacked ? "#64748b" : "#0f172a",
                          }}
                        >
                          {item.title}
                        </span>
                        {item.needsPurchase && (
                          <span style={{ fontSize: "7.5px", fontWeight: 700, color: "#c2410c", marginLeft: "4px" }}>
                            [Besorgen]
                          </span>
                        )}
                        {flightWarning && (
                          <span style={{ fontSize: "7.5px", fontWeight: 700, color: "#b91c1c", marginLeft: "4px" }}>
                            [!]
                          </span>
                        )}
                        {item.notes && (
                          <span style={{ fontSize: "7.5px", fontStyle: "italic", color: "#64748b", marginLeft: "4px" }}>
                            ({item.notes})
                          </span>
                        )}
                      </span>
                      <span style={{ fontFamily: "monospace", fontSize: "8px", color: "#334155", whiteSpace: "nowrap", flexShrink: 0 }}>
                        {item.amount}x{item.unit ? ` ${item.unit}` : ""}
                        {selectedParticipantId === "ALL" && (assignee || item.isShared)
                          ? ` · ${assignee ? assignee.name : "Offen"}`
                          : ""}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))
        )}
      </div>

      {/* Modals */}
      <CreatePackingListModal
        isOpen={isEditListOpen}
        onClose={() => setIsEditListOpen(false)}
        profiles={allProfiles}
        trips={allTrips}
        templates={templates}
        selectedYear={new Date().getFullYear()}
        listToEdit={list}
        onSaved={() => router.refresh()}
      />

      <PackingItemModal
        isOpen={isItemModalOpen}
        onClose={() => {
          setIsItemModalOpen(false)
          setItemToEdit(null)
          setDefaultLuggageType("")
        }}
        packingListId={list.id}
        categories={list.categories}
        participants={list.participants}
        itemToEdit={itemToEdit}
        defaultCategoryId={defaultCategoryId}
        defaultLuggageType={defaultLuggageType}
        defaultIsShared={filterMode === "shared" || filterMode === "unassigned"}
        defaultAssigneeId={
          selectedParticipantId !== "ALL" &&
          filterMode !== "shared" &&
          filterMode !== "unassigned"
            ? selectedParticipantId
            : ""
        }
        onSaved={(saved, isEdit) => {
          setList((prev) => ({
            ...prev,
            items: isEdit
              ? prev.items.map((i) => (i.id === saved.id ? saved : i))
              : [...prev.items, saved],
          }))
        }}
        onDelete={handleDeleteItem}
      />

      <ManageParticipantsModal
        isOpen={isParticipantsOpen}
        onClose={() => setIsParticipantsOpen(false)}
        packingListId={list.id}
        participants={list.participants}
        allProfiles={allProfiles}
        onParticipantsChange={(nextParticipants: PackingParticipant[]) => {
          const validIds = new Set(nextParticipants.map((p) => p.id))
          setList((prev) => ({
            ...prev,
            participants: nextParticipants,
            items: prev.items.map((item) =>
              item.assigneeId && !validIds.has(item.assigneeId)
                ? { ...item, assigneeId: null, assignee: null }
                : item
            ),
          }))
          if (
            selectedParticipantId !== "ALL" &&
            !validIds.has(selectedParticipantId)
          ) {
            selectParticipant("ALL")
          }
        }}
      />

      <AddCategoryModal
        isOpen={isAddCategoryOpen}
        onClose={() => setIsAddCategoryOpen(false)}
        packingListId={list.id}
        onCategoryAdded={(cat) => {
          setList((prev) => ({ ...prev, categories: [...prev.categories, cat] }))
        }}
      />

      <SaveTemplateModal
        isOpen={isSaveTemplateOpen}
        onClose={() => setIsSaveTemplateOpen(false)}
        packingListId={list.id}
        defaultName={list.title}
        defaultTravelType={list.travelType}
      />

      <ConfirmModal
        isOpen={confirmAction !== null}
        title={
          confirmAction?.type === "deleteList"
            ? "Packliste löschen?"
            : confirmAction?.type === "resetChecks"
            ? "Alle Haken zurücksetzen?"
            : "Kategorie löschen?"
        }
        description={
          confirmAction?.type === "deleteList"
            ? `Möchtest du "${list.title}" und alle Gegenstände wirklich löschen? Die verknüpfte Reise bleibt erhalten.`
            : confirmAction?.type === "resetChecks"
            ? "Alle gepackten Gegenstände werden wieder als offen markiert. Deine Liste und Zuweisungen bleiben vollständig erhalten."
            : `Möchtest du die Kategorie "${confirmAction?.category.name}" inklusive aller darin enthaltenen Gegenstände löschen?`
        }
        confirmLabel={
          confirmAction?.type === "resetChecks"
            ? "Zurücksetzen"
            : "Endgültig löschen"
        }
        danger={confirmAction?.type !== "resetChecks"}
        isPending={isActionBusy}
        onConfirm={handleConfirmAction}
        onClose={() => setConfirmAction(null)}
      />
    </div>
  )
}
