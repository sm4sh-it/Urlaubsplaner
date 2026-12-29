import { LuggageType, PackingItem, QuantityRule } from "@/types"
import { PACKING_PRESET_MODULES } from "./packingPresets"

export const LUGGAGE_LABELS: Record<LuggageType, string> = {
  HAND_LUGGAGE: "Handgepäck",
  CHECKED_LUGGAGE: "Koffer",
  ON_BODY: "Am Körper",
}

export function parseTransportList(transport?: string | null): string[] {
  if (!transport) return []
  return transport
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
}

export function hasFlightTransport(transport?: string | null): boolean {
  return parseTransportList(transport).some((t) => t.toLowerCase() === "flugzeug")
}

export function parseExternalParticipants(raw?: string | null): string[] {
  if (!raw) return []
  const seen = new Set<string>()
  const result: string[] = []

  for (const part of raw.split(/[,;]/)) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(trimmed)
  }

  return result
}

function parseIsoDateUtc(dateStr: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null
  const [y, m, d] = dateStr.split("-").map(Number)
  if (!y || !m || !d) return null
  return Date.UTC(y, m - 1, d)
}

export interface EffectivePackingDaysResult {
  calendarDays: number
  nights: number
  effectiveDays: number
}

export function calculateEffectivePackingDays(params: {
  startDate?: string | null
  endDate?: string | null
  duration?: number | null
  startDayType?: string | null
  endDayType?: string | null
}): EffectivePackingDaysResult {
  let calendarDays = Math.max(1, params.duration ?? 1)

  if (params.startDate && params.endDate) {
    const startMs = parseIsoDateUtc(params.startDate)
    const endMs = parseIsoDateUtc(params.endDate)
    if (startMs !== null && endMs !== null && endMs >= startMs) {
      calendarDays = Math.max(1, Math.round((endMs - startMs) / 86_400_000) + 1)
    }
  }

  const nights = Math.max(0, calendarDays - 1)
  let effectiveDays = calendarDays

  if (calendarDays > 1 && params.startDayType === "NONE") {
    effectiveDays -= 1
  }
  if (calendarDays > 1 && params.endDayType === "NONE") {
    effectiveDays -= 1
  }

  return {
    calendarDays,
    nights,
    effectiveDays: Math.max(1, effectiveDays),
  }
}

export function calculateSmartQuantity(
  rule: QuantityRule | string,
  baseAmount: number,
  effectiveDays: number,
  buffers: { laundryBuffer?: number | null; shirtBuffer?: number | null }
): number {
  const safeDays = Math.max(1, Math.round(effectiveDays))
  if (rule === "LAUNDRY") {
    return Math.max(1, safeDays + Math.max(0, buffers.laundryBuffer ?? 2))
  }
  if (rule === "SHIRT") {
    return Math.max(1, safeDays + Math.max(0, buffers.shirtBuffer ?? 2))
  }
  return Math.max(1, Math.round(baseAmount || 1))
}

export interface PresetParticipantInput {
  profileId?: string | null
  name: string
  color?: string | null
  laundryBuffer?: number | null
  shirtBuffer?: number | null
}

export interface CustomTemplateItemInput {
  category: string
  title: string
  amount: number
  unit?: string | null
  isShared: boolean
  luggageType?: string | null
  quantityRule: string
}

export interface GeneratedPackingItemInput {
  category: string
  title: string
  amount: number
  unit: string | null
  isShared: boolean
  assigneeIndex: number | null
  luggageType: string | null
  order: number
}

export function generateItemsFromPresets(params: {
  presetModuleIds: string[]
  systemOverrides?: Record<string, CustomTemplateItemInput[]>
  customTemplateItems?: CustomTemplateItemInput[]
  participants: PresetParticipantInput[]
  effectiveDays: number
}): GeneratedPackingItemInput[] {
  const realParticipants = params.participants.filter(
    (p) => p.profileId !== "ALLE_FERIEN" && p.name !== "ALLE_FERIEN"
  )

  const seen = new Set<string>()
  const mergedDefs: CustomTemplateItemInput[] = []

  const addDef = (def: CustomTemplateItemInput) => {
    const key = `${def.category.trim().toLowerCase()}::${def.title.trim().toLowerCase()}::${def.isShared ? "1" : "0"}`
    if (seen.has(key)) return
    seen.add(key)
    mergedDefs.push(def)
  }

  for (const modId of params.presetModuleIds) {
    if (
      params.systemOverrides &&
      Object.prototype.hasOwnProperty.call(params.systemOverrides, modId)
    ) {
      for (const item of params.systemOverrides[modId]) {
        addDef({
          category: item.category,
          title: item.title,
          amount: item.amount,
          unit: item.unit ?? null,
          isShared: item.isShared,
          luggageType: item.luggageType ?? null,
          quantityRule: item.quantityRule,
        })
      }
      continue
    }

    const presetModule = PACKING_PRESET_MODULES.find((m) => m.id === modId)
    if (!presetModule) continue
    for (const item of presetModule.items) {
      addDef({
        category: item.category,
        title: item.title,
        amount: item.amount,
        unit: item.unit ?? null,
        isShared: item.isShared,
        luggageType: item.luggageType ?? null,
        quantityRule: item.quantityRule,
      })
    }
  }

  for (const item of params.customTemplateItems ?? []) {
    addDef(item)
  }

  const orderByCategory = new Map<string, number>()
  const nextOrder = (cat: string) => {
    const current = orderByCategory.get(cat) ?? 0
    orderByCategory.set(cat, current + 1)
    return current
  }

  const generated: GeneratedPackingItemInput[] = []

  for (const def of mergedDefs) {
    if (def.isShared) {
      generated.push({
        category: def.category,
        title: def.title,
        amount: calculateSmartQuantity(def.quantityRule, def.amount, params.effectiveDays, {}),
        unit: def.unit ?? null,
        isShared: true,
        assigneeIndex: null,
        luggageType: def.luggageType ?? null,
        order: nextOrder(def.category),
      })
      continue
    }

    if (realParticipants.length === 0) {
      generated.push({
        category: def.category,
        title: def.title,
        amount: calculateSmartQuantity(def.quantityRule, def.amount, params.effectiveDays, {}),
        unit: def.unit ?? null,
        isShared: false,
        assigneeIndex: null,
        luggageType: def.luggageType ?? null,
        order: nextOrder(def.category),
      })
      continue
    }

    realParticipants.forEach((p, idx) => {
      generated.push({
        category: def.category,
        title: def.title,
        amount: calculateSmartQuantity(def.quantityRule, def.amount, params.effectiveDays, {
          laundryBuffer: p.laundryBuffer,
          shirtBuffer: p.shirtBuffer,
        }),
        unit: def.unit ?? null,
        isShared: false,
        assigneeIndex: idx,
        luggageType: def.luggageType ?? null,
        order: nextOrder(def.category),
      })
    })
  }

  return generated
}

const BATTERY_REGEX = /powerbank|akku|lithium|e-zigarette|vape|laptop/i
const FORBIDDEN_CARRYON_REGEX = /taschenmesser|messer|schere|werkzeug|gaskartusche/i
const LIQUID_REGEX = /sonnencreme|shampoo|duschgel|deo|after-sun|spüli|desinfektion|spray|parfüm|lotion|zahnpasta/i

export function getFlightWarning(
  item: { title: string; luggageType?: string | null },
  isFlight: boolean
): string | null {
  if (!isFlight || !item.luggageType) return null

  if (item.luggageType === "CHECKED_LUGGAGE" && BATTERY_REGEX.test(item.title)) {
    return "Akku/Elektronik gehört ins Handgepäck"
  }
  if (item.luggageType === "HAND_LUGGAGE" && FORBIDDEN_CARRYON_REGEX.test(item.title)) {
    return "Nicht im Handgepäck erlaubt"
  }
  if (item.luggageType === "HAND_LUGGAGE" && LIQUID_REGEX.test(item.title)) {
    return "Flüssigkeit: max. 100 ml im Handgepäck"
  }

  return null
}

export interface PackingStats {
  total: number
  packed: number
  percent: number
  needsPurchase: number
  sharedTotal: number
  unassignedShared: number
}

export function calculatePackingStats(
  items: Pick<PackingItem, "isPacked" | "needsPurchase" | "isShared" | "assigneeId">[]
): PackingStats {
  const total = items.length
  let packed = 0
  let needsPurchase = 0
  let sharedTotal = 0
  let unassignedShared = 0

  for (const item of items) {
    if (item.isPacked) packed++
    if (item.needsPurchase) needsPurchase++
    if (item.isShared) {
      sharedTotal++
      if (!item.assigneeId) unassignedShared++
    }
  }

  return {
    total,
    packed,
    percent: total > 0 ? Math.round((packed / total) * 100) : 0,
    needsPurchase,
    sharedTotal,
    unassignedShared,
  }
}

export type PackingFilterMode = "all" | "shared" | "unassigned" | "purchase"

export interface PackingFilterOptions {
  participantId: string // "ALL" or PackingParticipant.id
  mode: PackingFilterMode
  searchQuery?: string
  hidePacked?: boolean
}

export function filterPackingItems<
  T extends Pick<PackingItem, "title" | "notes" | "isPacked" | "needsPurchase" | "isShared" | "assigneeId">
>(items: T[], options: PackingFilterOptions): T[] {
  const query = options.searchQuery?.trim().toLowerCase() ?? ""
  const isSinglePerson = options.participantId !== "ALL"

  return items.filter((item) => {
    if (options.hidePacked && item.isPacked) return false

    if (query) {
      const inTitle = item.title.toLowerCase().includes(query)
      const inNotes = (item.notes ?? "").toLowerCase().includes(query)
      if (!inTitle && !inNotes) return false
    }

    if (options.mode === "unassigned") {
      return item.isShared && !item.assigneeId
    }

    if (isSinglePerson) {
      if (options.mode === "shared") {
        return item.isShared && item.assigneeId === options.participantId
      }
      if (options.mode === "purchase") {
        return item.needsPurchase && item.assigneeId === options.participantId
      }
      // mode === "all"
      return item.assigneeId === options.participantId
    }

    if (options.mode === "shared") return item.isShared
    if (options.mode === "purchase") return item.needsPurchase
    return true
  })
}

export type PackingGroupBy = "category" | "luggage"
export type LuggageGroupKey = LuggageType | "UNSPECIFIED"

export const LUGGAGE_GROUP_ORDER: {
  key: LuggageGroupKey
  label: string
  shortLabel: string
}[] = [
  { key: "CHECKED_LUGGAGE", label: "Koffer / Aufgabegepäck", shortLabel: "Koffer" },
  { key: "HAND_LUGGAGE", label: "Handgepäck", shortLabel: "Handgepäck" },
  { key: "ON_BODY", label: "Am Körper", shortLabel: "Am Körper" },
  { key: "UNSPECIFIED", label: "Ohne Packort", shortLabel: "Ohne Packort" },
]

export function normalizeLuggageGroupKey(luggageType?: string | null): LuggageGroupKey {
  if (
    luggageType === "HAND_LUGGAGE" ||
    luggageType === "CHECKED_LUGGAGE" ||
    luggageType === "ON_BODY"
  ) {
    return luggageType
  }
  return "UNSPECIFIED"
}

type SortablePackingItem = Pick<PackingItem, "title"> & {
  order?: number
  assignee?: { name: string } | null
}

export function comparePackingItemsAlpha(
  a: SortablePackingItem,
  b: SortablePackingItem
): number {
  const titleCmp = a.title.localeCompare(b.title, "de", {
    sensitivity: "base",
    numeric: true,
  })
  if (titleCmp !== 0) return titleCmp

  const assigneeA = a.assignee?.name ?? ""
  const assigneeB = b.assignee?.name ?? ""
  const assigneeCmp = assigneeA.localeCompare(assigneeB, "de", {
    sensitivity: "base",
  })
  if (assigneeCmp !== 0) return assigneeCmp

  return (a.order ?? 0) - (b.order ?? 0)
}

export interface LuggagePackingGroup<T> {
  key: LuggageGroupKey
  label: string
  shortLabel: string
  items: T[]
  totalCount: number
  packedCount: number
}

export function groupPackingItemsByLuggage<
  T extends Pick<PackingItem, "title" | "isPacked" | "luggageType"> & {
    order?: number
    assignee?: { name: string } | null
  }
>(params: {
  filteredItems: T[]
  scopedItems: T[]
  sortPackedToBottom?: boolean
}): LuggagePackingGroup<T>[] {
  const sortPackedToBottom = params.sortPackedToBottom ?? true

  return LUGGAGE_GROUP_ORDER.map((group) => {
    const items = params.filteredItems
      .filter((item) => normalizeLuggageGroupKey(item.luggageType) === group.key)
      .sort((a, b) =>
        sortPackedToBottom
          ? Number(a.isPacked) - Number(b.isPacked) || comparePackingItemsAlpha(a, b)
          : comparePackingItemsAlpha(a, b)
      )

    const scopedInGroup = params.scopedItems.filter(
      (item) => normalizeLuggageGroupKey(item.luggageType) === group.key
    )
    const packedCount = scopedInGroup.filter((item) => item.isPacked).length

    return {
      key: group.key,
      label: group.label,
      shortLabel: group.shortLabel,
      items,
      totalCount: scopedInGroup.length,
      packedCount,
    }
  }).filter((group) => group.items.length > 0)
}
