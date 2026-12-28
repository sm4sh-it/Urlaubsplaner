import { TripPackingList } from "@/types"

function formatItemLabel(item: {
  title: string
  amount: number
  unit?: string | null
  isPacked: boolean
  needsPurchase: boolean
}): string {
  const qty = item.amount > 1 ? `${item.amount}x ` : ""
  const unit = item.unit && item.amount > 1 ? ` (${item.unit})` : item.unit && item.amount === 1 ? ` (${item.unit})` : ""
  const status = item.isPacked ? "✅ " : item.needsPurchase ? "🛒 " : "⬜ "
  return `${status}${qty}${item.title}${unit}`
}

export function buildWhatsAppPackingText(
  list: TripPackingList,
  mode: "shared" | "all" | "purchase" = "shared"
): string {
  const modeTitle =
    mode === "shared"
      ? "Gemeinschaft"
      : mode === "purchase"
      ? "Einkaufsliste"
      : "Gesamtliste"

  let text = `🧳 *Packliste: ${list.title}* (${modeTitle})\n`

  if (list.startDate) {
    text += `📅 ${list.startDate}${list.endDate && list.endDate !== list.startDate ? ` bis ${list.endDate}` : ""}\n`
  }

  text += "\n"

  const relevantItems =
    mode === "shared"
      ? list.items.filter((i) => i.isShared)
      : mode === "purchase"
      ? list.items.filter((i) => i.needsPurchase)
      : list.items

  if (relevantItems.length === 0) {
    return `${text}Keine Einträge in dieser Ansicht.`
  }

  if (mode === "purchase") {
    text += "*Noch zu besorgen:*\n"
    relevantItems.forEach((item) => {
      const owner = item.assigneeId
        ? list.participants.find((p) => p.id === item.assigneeId)?.name
        : null
      const ownerSuffix = owner ? ` [${owner}]` : ""
      text += `• ${formatItemLabel(item)}${ownerSuffix}\n`
    })
    return text.trimEnd()
  }

  const assignedMap = new Map<string, typeof relevantItems>()
  const unassigned: typeof relevantItems = []

  for (const item of relevantItems) {
    if (!item.assigneeId) {
      unassigned.push(item)
      continue
    }
    const existing = assignedMap.get(item.assigneeId) ?? []
    existing.push(item)
    assignedMap.set(item.assigneeId, existing)
  }

  for (const participant of list.participants) {
    const items = assignedMap.get(participant.id)
    if (!items || items.length === 0) continue
    text += `*${participant.name}:*\n`
    items.forEach((item) => {
      text += `• ${formatItemLabel(item)}\n`
    })
    text += "\n"
  }

  if (unassigned.length > 0) {
    text += "*⚠️ Noch offen / unzugewiesen:*\n"
    unassigned.forEach((item) => {
      text += `• ${formatItemLabel(item)}\n`
    })
  }

  return text.trimEnd()
}
