"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import {
  DEFAULT_PACKING_CATEGORIES,
  PACKING_PRESET_MODULES,
  inferQuantityRule,
} from "@/lib/packingPresets"
import {
  type CustomTemplateItemInput,
  generateItemsFromPresets,
} from "@/lib/packingUtils"

const dateRegex = /^\d{4}-\d{2}-\d{2}$/
const luggageEnum = z.enum(["HAND_LUGGAGE", "CHECKED_LUGGAGE", "ON_BODY"])
const quantityRuleEnum = z.enum(["FIXED", "LAUNDRY", "SHIRT"])

const participantInputSchema = z.object({
  profileId: z.string().nullable().optional(),
  name: z.string().min(1, "Name ist erforderlich").max(60),
  color: z.string().nullable().optional(),
})

const createPackingListSchema = z.object({
  title: z.string().min(1, "Titel ist erforderlich").max(120),
  tripId: z.string().nullable().optional(),
  startDate: z.string().regex(dateRegex, "Ungültiges Startdatum").nullable().optional(),
  endDate: z.string().regex(dateRegex, "Ungültiges Enddatum").nullable().optional(),
  travelType: z.string().max(60).nullable().optional(),
  transport: z.string().max(200).nullable().optional(),
  effectiveDays: z.number().int().min(1).max(365).default(7),
  presetModuleIds: z.array(z.string()).default(["basis"]),
  customTemplateId: z.string().nullable().optional(),
  customTemplateIds: z.array(z.string()).default([]),
  participants: z.array(participantInputSchema).default([]),
})

const updatePackingListSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  tripId: z.string().nullable().optional(),
  startDate: z.string().regex(dateRegex).nullable().optional(),
  endDate: z.string().regex(dateRegex).nullable().optional(),
  travelType: z.string().max(60).nullable().optional(),
  transport: z.string().max(200).nullable().optional(),
})

const categorySchema = z.object({
  name: z.string().min(1, "Kategoriename ist erforderlich").max(60),
  icon: z.string().max(40).nullable().optional(),
  color: z.string().max(20).nullable().optional(),
})

const addItemSchema = z.object({
  categoryId: z.string().min(1),
  title: z.string().min(1, "Bezeichnung ist erforderlich").max(120),
  amount: z.number().int().min(1).max(999).default(1),
  unit: z.string().max(30).nullable().optional(),
  isShared: z.boolean().default(false),
  assigneeId: z.string().nullable().optional(),
  luggageType: luggageEnum.nullable().optional(),
  needsPurchase: z.boolean().default(false),
  notes: z.string().max(500).nullable().optional(),
})

const updateItemSchema = z.object({
  categoryId: z.string().min(1).optional(),
  title: z.string().min(1).max(120).optional(),
  amount: z.number().int().min(1).max(999).optional(),
  unit: z.string().max(30).nullable().optional(),
  isPacked: z.boolean().optional(),
  needsPurchase: z.boolean().optional(),
  isShared: z.boolean().optional(),
  assigneeId: z.string().nullable().optional(),
  luggageType: luggageEnum.nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
})

const templateItemInputSchema = z.object({
  category: z.string().min(1, "Kategorie ist erforderlich").max(60),
  title: z.string().min(1, "Bezeichnung ist erforderlich").max(120),
  amount: z.number().int().min(1).max(999).default(1),
  unit: z.string().max(30).nullable().optional(),
  isShared: z.boolean().default(false),
  luggageType: luggageEnum.nullable().optional(),
  quantityRule: quantityRuleEnum.default("FIXED"),
})

const savePackingTemplateSchema = z.object({
  templateId: z.string().nullable().optional(),
  systemKey: z.string().nullable().optional(),
  name: z.string().min(1, "Modulname ist erforderlich").max(80),
  description: z.string().max(300).nullable().optional(),
  travelType: z.string().max(60).nullable().optional(),
  items: z.array(templateItemInputSchema).max(300),
})

const saveTemplateSchema = z.object({
  name: z.string().min(1, "Vorlagenname ist erforderlich").max(80),
  travelType: z.string().max(60).nullable().optional(),
  description: z.string().max(300).nullable().optional(),
})

function filterRealParticipants(
  participants: z.infer<typeof participantInputSchema>[]
) {
  return participants
    .filter((p) => p.profileId !== "ALLE_FERIEN" && p.name.trim() !== "ALLE_FERIEN")
    .map((p) => ({
      profileId: p.profileId && p.profileId !== "ALLE_FERIEN" ? p.profileId : null,
      name: p.name.trim(),
      color: p.color || "#0088c2",
    }))
}

function revalidatePackingPaths(packingListId?: string) {
  revalidatePath("/packing")
  revalidatePath("/")
  revalidatePath("/calendar")
  revalidatePath("/archive")
  revalidatePath("/statistics")
  revalidatePath("/budget")
  if (packingListId) {
    revalidatePath(`/packing/${packingListId}`)
  }
}

export async function createPackingList(
  input: z.infer<typeof createPackingListSchema>
) {
  try {
    const parsed = createPackingListSchema.parse(input)
    const cleanParticipants = filterRealParticipants(parsed.participants)

    const profileIds = cleanParticipants
      .map((p) => p.profileId)
      .filter((id): id is string => Boolean(id))

    const dbProfiles =
      profileIds.length > 0
        ? await prisma.profile.findMany({
            where: { id: { in: profileIds } },
            select: {
              id: true,
              name: true,
              color: true,
              packingLaundryBuffer: true,
              packingShirtBuffer: true,
            },
          })
        : []
    const profileMap = new Map(dbProfiles.map((p) => [p.id, p]))

    const participantsWithBuffers = cleanParticipants.map((p) => {
      const dbP = p.profileId ? profileMap.get(p.profileId) : undefined
      return {
        profileId: p.profileId,
        name: dbP?.name ?? p.name,
        color: dbP?.color ?? p.color ?? "#0088c2",
        laundryBuffer: dbP?.packingLaundryBuffer ?? 2,
        shirtBuffer: dbP?.packingShirtBuffer ?? 2,
      }
    })

    const customIds = Array.from(
      new Set([
        ...parsed.customTemplateIds,
        ...(parsed.customTemplateId ? [parsed.customTemplateId] : []),
      ])
    )

    const [systemOverrideTemplates, selectedCustomTemplates] = await Promise.all([
      parsed.presetModuleIds.length > 0
        ? prisma.packingTemplate.findMany({
            where: { systemKey: { in: parsed.presetModuleIds } },
            include: { items: { orderBy: { order: "asc" } } },
          })
        : Promise.resolve([]),
      customIds.length > 0
        ? prisma.packingTemplate.findMany({
            where: { id: { in: customIds } },
            include: { items: { orderBy: { order: "asc" } } },
          })
        : Promise.resolve([]),
    ])

    const systemOverrides: Record<string, CustomTemplateItemInput[]> = {}
    for (const tpl of systemOverrideTemplates) {
      if (!tpl.systemKey) continue
      systemOverrides[tpl.systemKey] = tpl.items.map((item) => ({
        category: item.category,
        title: item.title,
        amount: item.amount,
        unit: item.unit,
        isShared: item.isShared,
        luggageType: item.luggageType,
        quantityRule: item.quantityRule,
      }))
    }

    const customById = new Map(
      selectedCustomTemplates
        .filter((tpl) => tpl.systemKey === null)
        .map((tpl) => [tpl.id, tpl])
    )

    const customTemplateItems: CustomTemplateItemInput[] = []
    for (const cid of customIds) {
      const tpl = customById.get(cid)
      if (!tpl) continue
      for (const item of tpl.items) {
        customTemplateItems.push({
          category: item.category,
          title: item.title,
          amount: item.amount,
          unit: item.unit,
          isShared: item.isShared,
          luggageType: item.luggageType,
          quantityRule: item.quantityRule,
        })
      }
    }

    const generatedItems = generateItemsFromPresets({
      presetModuleIds: parsed.presetModuleIds,
      systemOverrides,
      customTemplateItems,
      participants: participantsWithBuffers,
      effectiveDays: parsed.effectiveDays,
    })

    const categoryNames = new Map<string, { name: string; icon: string | null; color: string | null; order: number }>()
    for (const def of DEFAULT_PACKING_CATEGORIES) {
      categoryNames.set(def.name, {
        name: def.name,
        icon: def.icon,
        color: def.color,
        order: def.order,
      })
    }
    for (const item of generatedItems) {
      if (!categoryNames.has(item.category)) {
        categoryNames.set(item.category, {
          name: item.category,
          icon: "tag",
          color: "#64748b",
          order: categoryNames.size,
        })
      }
    }

    const created = await prisma.$transaction(async (tx) => {
      if (parsed.tripId) {
        const existing = await tx.tripPackingList.findUnique({
          where: { tripId: parsed.tripId },
          select: { id: true },
        })
        if (existing) {
          throw new Error("Für diese Reise existiert bereits eine Packliste.")
        }
      }

      const list = await tx.tripPackingList.create({
        data: {
          title: parsed.title.trim(),
          tripId: parsed.tripId || null,
          startDate: parsed.startDate || null,
          endDate: parsed.endDate || null,
          travelType: parsed.travelType || null,
          transport: parsed.transport || null,
        },
      })

      const createdParticipants: { id: string }[] = []
      for (const p of participantsWithBuffers) {
        const cp = await tx.packingParticipant.create({
          data: {
            packingListId: list.id,
            profileId: p.profileId,
            name: p.name,
            color: p.color,
          },
        })
        createdParticipants.push(cp)
      }

      const categoryIdByName = new Map<string, string>()
      for (const cat of categoryNames.values()) {
        const cc = await tx.packingCategory.create({
          data: {
            packingListId: list.id,
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
            order: cat.order,
          },
        })
        categoryIdByName.set(cat.name, cc.id)
      }

      if (generatedItems.length > 0) {
        await tx.packingItem.createMany({
          data: generatedItems.map((item) => ({
            packingListId: list.id,
            categoryId: categoryIdByName.get(item.category)!,
            title: item.title,
            amount: item.amount,
            unit: item.unit,
            order: item.order,
            isPacked: false,
            needsPurchase: false,
            isShared: item.isShared,
            assigneeId:
              item.assigneeIndex !== null
                ? createdParticipants[item.assigneeIndex]?.id ?? null
                : null,
            luggageType: item.luggageType,
          })),
        })
      }

      return list
    })

    revalidatePackingPaths(created.id)
    return { success: true, data: created }
  } catch (error: any) {
    console.error("Fehler beim Erstellen der Packliste:", error)
    return { success: false, error: error.message || "Packliste konnte nicht erstellt werden." }
  }
}

export async function updatePackingList(
  id: string,
  input: z.infer<typeof updatePackingListSchema>
) {
  try {
    const parsed = updatePackingListSchema.parse(input)

    if (parsed.tripId) {
      const existing = await prisma.tripPackingList.findFirst({
        where: { tripId: parsed.tripId, NOT: { id } },
        select: { id: true },
      })
      if (existing) {
        return { success: false, error: "Diese Reise ist bereits mit einer anderen Packliste verknüpft." }
      }
    }

    const updated = await prisma.tripPackingList.update({
      where: { id },
      data: {
        title: parsed.title?.trim(),
        tripId: parsed.tripId === undefined ? undefined : parsed.tripId || null,
        startDate: parsed.startDate === undefined ? undefined : parsed.startDate || null,
        endDate: parsed.endDate === undefined ? undefined : parsed.endDate || null,
        travelType: parsed.travelType === undefined ? undefined : parsed.travelType || null,
        transport: parsed.transport === undefined ? undefined : parsed.transport || null,
      },
    })

    revalidatePackingPaths(id)
    return { success: true, data: updated }
  } catch (error: any) {
    console.error("Fehler beim Aktualisieren der Packliste:", error)
    return { success: false, error: error.message || "Packliste konnte nicht gespeichert werden." }
  }
}

export async function deletePackingList(id: string) {
  try {
    await prisma.tripPackingList.delete({ where: { id } })
    revalidatePackingPaths(id)
    return { success: true }
  } catch (error: any) {
    console.error("Fehler beim Löschen der Packliste:", error)
    return { success: false, error: error.message || "Packliste konnte nicht gelöscht werden." }
  }
}

export async function duplicatePackingList(
  sourceId: string,
  options?: {
    title?: string
    tripId?: string | null
    startDate?: string | null
    endDate?: string | null
  }
) {
  try {
    const source = await prisma.tripPackingList.findUnique({
      where: { id: sourceId },
      include: {
        participants: true,
        categories: { orderBy: { order: "asc" } },
        items: { orderBy: { order: "asc" } },
      },
    })

    if (!source) {
      return { success: false, error: "Quell-Packliste nicht gefunden." }
    }

    const newList = await prisma.$transaction(async (tx) => {
      const created = await tx.tripPackingList.create({
        data: {
          title: options?.title?.trim() || `${source.title} (Kopie)`,
          tripId: options?.tripId || null,
          startDate: options?.startDate !== undefined ? options.startDate : source.startDate,
          endDate: options?.endDate !== undefined ? options.endDate : source.endDate,
          travelType: source.travelType,
          transport: source.transport,
        },
      })

      const participantMap = new Map<string, string>()
      for (const p of source.participants) {
        if (p.profileId === "ALLE_FERIEN" || p.name === "ALLE_FERIEN") continue
        const cp = await tx.packingParticipant.create({
          data: {
            packingListId: created.id,
            profileId: p.profileId,
            name: p.name,
            color: p.color,
          },
        })
        participantMap.set(p.id, cp.id)
      }

      const categoryMap = new Map<string, string>()
      for (const c of source.categories) {
        const cc = await tx.packingCategory.create({
          data: {
            packingListId: created.id,
            name: c.name,
            icon: c.icon,
            color: c.color,
            order: c.order,
          },
        })
        categoryMap.set(c.id, cc.id)
      }

      if (source.items.length > 0) {
        await tx.packingItem.createMany({
          data: source.items
            .filter((item) => categoryMap.has(item.categoryId))
            .map((item) => ({
              packingListId: created.id,
              categoryId: categoryMap.get(item.categoryId)!,
              title: item.title,
              amount: item.amount,
              unit: item.unit,
              order: item.order,
              isPacked: false,
              needsPurchase: false,
              isShared: item.isShared,
              assigneeId: item.assigneeId ? participantMap.get(item.assigneeId) ?? null : null,
              luggageType: item.luggageType,
              notes: item.notes,
            })),
        })
      }

      return created
    })

    revalidatePackingPaths(newList.id)
    return { success: true, data: newList }
  } catch (error: any) {
    console.error("Fehler beim Duplizieren der Packliste:", error)
    return { success: false, error: error.message || "Packliste konnte nicht dupliziert werden." }
  }
}

export async function addPackingParticipant(
  packingListId: string,
  input: z.infer<typeof participantInputSchema>
) {
  try {
    const parsed = participantInputSchema.parse(input)
    if (parsed.profileId === "ALLE_FERIEN" || parsed.name.trim() === "ALLE_FERIEN") {
      return { success: false, error: "Das virtuelle Profil ALLE_FERIEN kann nicht hinzugefügt werden." }
    }

    const participant = await prisma.packingParticipant.create({
      data: {
        packingListId,
        profileId: parsed.profileId || null,
        name: parsed.name.trim(),
        color: parsed.color || "#0088c2",
      },
      include: { profile: true },
    })

    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true, data: participant }
  } catch (error: any) {
    console.error("Fehler beim Hinzufügen des Teilnehmers:", error)
    return { success: false, error: error.message || "Teilnehmer konnte nicht hinzugefügt werden." }
  }
}

export async function deletePackingParticipant(
  participantId: string,
  packingListId: string
) {
  try {
    await prisma.packingParticipant.delete({ where: { id: participantId } })
    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true }
  } catch (error: any) {
    console.error("Fehler beim Entfernen des Teilnehmers:", error)
    return { success: false, error: error.message || "Teilnehmer konnte nicht entfernt werden." }
  }
}

export async function addPackingCategory(
  packingListId: string,
  input: z.infer<typeof categorySchema>
) {
  try {
    const parsed = categorySchema.parse(input)
    const count = await prisma.packingCategory.count({ where: { packingListId } })
    const category = await prisma.packingCategory.create({
      data: {
        packingListId,
        name: parsed.name.trim(),
        icon: parsed.icon || "tag",
        color: parsed.color || "#0088c2",
        order: count,
      },
    })

    revalidatePath(`/packing/${packingListId}`)
    return { success: true, data: category }
  } catch (error: any) {
    console.error("Fehler beim Anlegen der Kategorie:", error)
    return { success: false, error: error.message || "Kategorie konnte nicht angelegt werden." }
  }
}

export async function deletePackingCategory(
  categoryId: string,
  packingListId: string
) {
  try {
    await prisma.packingCategory.delete({ where: { id: categoryId } })
    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true }
  } catch (error: any) {
    console.error("Fehler beim Löschen der Kategorie:", error)
    return { success: false, error: error.message || "Kategorie konnte nicht gelöscht werden." }
  }
}

export async function addPackingItem(
  packingListId: string,
  input: z.infer<typeof addItemSchema>
) {
  try {
    const parsed = addItemSchema.parse(input)
    const maxOrder = await prisma.packingItem.aggregate({
      where: { packingListId, categoryId: parsed.categoryId },
      _max: { order: true },
    })

    const item = await prisma.packingItem.create({
      data: {
        packingListId,
        categoryId: parsed.categoryId,
        title: parsed.title.trim(),
        amount: parsed.amount,
        unit: parsed.unit?.trim() || null,
        order: (maxOrder._max.order ?? -1) + 1,
        isPacked: false,
        needsPurchase: parsed.needsPurchase,
        isShared: parsed.isShared,
        assigneeId: parsed.assigneeId || null,
        luggageType: parsed.luggageType || null,
        notes: parsed.notes?.trim() || null,
      },
      include: { assignee: true },
    })

    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true, data: item }
  } catch (error: any) {
    console.error("Fehler beim Hinzufügen des Gegenstands:", error)
    return { success: false, error: error.message || "Gegenstand konnte nicht angelegt werden." }
  }
}

export async function updatePackingItem(
  itemId: string,
  packingListId: string,
  input: z.infer<typeof updateItemSchema>
) {
  try {
    const parsed = updateItemSchema.parse(input)
    const isPackedValue = parsed.isPacked
    const needsPurchaseValue =
      isPackedValue === true
        ? false
        : parsed.needsPurchase

    const item = await prisma.packingItem.update({
      where: { id: itemId },
      data: {
        categoryId: parsed.categoryId,
        title: parsed.title?.trim(),
        amount: parsed.amount,
        unit: parsed.unit === undefined ? undefined : parsed.unit?.trim() || null,
        isPacked:
          needsPurchaseValue === true && isPackedValue === undefined
            ? false
            : isPackedValue,
        needsPurchase: needsPurchaseValue,
        isShared: parsed.isShared,
        assigneeId: parsed.assigneeId === undefined ? undefined : parsed.assigneeId || null,
        luggageType: parsed.luggageType === undefined ? undefined : parsed.luggageType || null,
        notes: parsed.notes === undefined ? undefined : parsed.notes?.trim() || null,
      },
      include: { assignee: true },
    })

    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true, data: item }
  } catch (error: any) {
    console.error("Fehler beim Aktualisieren des Gegenstands:", error)
    return { success: false, error: error.message || "Gegenstand konnte nicht gespeichert werden." }
  }
}

export async function togglePackingItemPacked(
  itemId: string,
  packingListId: string,
  isPacked: boolean
) {
  try {
    const parsedPacked = z.boolean().parse(isPacked)
    const item = await prisma.packingItem.update({
      where: { id: itemId },
      data: parsedPacked
        ? { isPacked: true, needsPurchase: false }
        : { isPacked: false },
      include: { assignee: true },
    })

    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true, data: item }
  } catch (error: any) {
    console.error("Fehler beim Umschalten des Packstatus:", error)
    return { success: false, error: error.message || "Status konnte nicht aktualisiert werden." }
  }
}

export async function togglePackingItemNeedsPurchase(
  itemId: string,
  packingListId: string,
  needsPurchase: boolean
) {
  try {
    const parsedPurchase = z.boolean().parse(needsPurchase)
    const item = await prisma.packingItem.update({
      where: { id: itemId },
      data: parsedPurchase
        ? { needsPurchase: true, isPacked: false }
        : { needsPurchase: false },
      include: { assignee: true },
    })

    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true, data: item }
  } catch (error: any) {
    console.error("Fehler beim Umschalten des Besorgen-Status:", error)
    return { success: false, error: error.message || "Status konnte nicht aktualisiert werden." }
  }
}

export async function assignPackingItem(
  itemId: string,
  packingListId: string,
  assigneeId: string | null
) {
  try {
    const item = await prisma.packingItem.update({
      where: { id: itemId },
      data: { assigneeId: assigneeId || null },
      include: { assignee: true },
    })

    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true, data: item }
  } catch (error: any) {
    console.error("Fehler beim Zuweisen:", error)
    return { success: false, error: error.message || "Zuweisung fehlgeschlagen." }
  }
}

export async function deletePackingItem(
  itemId: string,
  packingListId: string
) {
  try {
    await prisma.packingItem.delete({ where: { id: itemId } })
    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true }
  } catch (error: any) {
    console.error("Fehler beim Löschen des Gegenstands:", error)
    return { success: false, error: error.message || "Gegenstand konnte nicht gelöscht werden." }
  }
}

export async function resetAllPackingChecks(packingListId: string) {
  try {
    await prisma.packingItem.updateMany({
      where: { packingListId },
      data: { isPacked: false },
    })

    revalidatePath(`/packing/${packingListId}`)
    revalidatePath("/packing")
    return { success: true }
  } catch (error: any) {
    console.error("Fehler beim Zurücksetzen der Haken:", error)
    return { success: false, error: error.message || "Haken konnten nicht zurückgesetzt werden." }
  }
}

export async function savePackingListAsTemplate(
  packingListId: string,
  input: z.infer<typeof saveTemplateSchema>
) {
  try {
    const parsed = saveTemplateSchema.parse(input)
    const list = await prisma.tripPackingList.findUnique({
      where: { id: packingListId },
      include: {
        categories: { orderBy: { order: "asc" } },
        items: { orderBy: { order: "asc" } },
      },
    })

    if (!list) {
      return { success: false, error: "Packliste nicht gefunden." }
    }

    const catById = new Map(list.categories.map((c) => [c.id, c.name]))
    const seen = new Set<string>()
    const templateItems: {
      category: string
      title: string
      amount: number
      unit: string | null
      isShared: boolean
      luggageType: string | null
      quantityRule: string
    }[] = []

    for (const item of list.items) {
      const catName = catById.get(item.categoryId) || "Sonstiges"
      const dedupeKey = `${catName.toLowerCase()}::${item.title.trim().toLowerCase()}::${item.isShared ? "1" : "0"}`
      if (seen.has(dedupeKey)) continue
      seen.add(dedupeKey)

      const rule = item.isShared ? "FIXED" : inferQuantityRule(item.title)
      templateItems.push({
        category: catName,
        title: item.title.trim(),
        amount: rule === "FIXED" ? item.amount : 1,
        unit: item.unit,
        isShared: item.isShared,
        luggageType: item.luggageType,
        quantityRule: quantityRuleEnum.parse(rule),
      })
    }

    const template = await prisma.packingTemplate.create({
      data: {
        name: parsed.name.trim(),
        travelType: parsed.travelType || list.travelType || null,
        description: parsed.description?.trim() || null,
        icon: "luggage",
        items: {
          create: templateItems.map((item, idx) => ({
            ...item,
            order: idx,
          })),
        },
      },
      include: { items: { orderBy: { order: "asc" } } },
    })

    revalidatePath("/packing")
    return { success: true, data: template }
  } catch (error: any) {
    console.error("Fehler beim Speichern der Vorlage:", error)
    return { success: false, error: error.message || "Vorlage konnte nicht gespeichert werden." }
  }
}

export async function savePackingTemplate(
  input: z.infer<typeof savePackingTemplateSchema>
) {
  try {
    const parsed = savePackingTemplateSchema.parse(input)

    if (
      parsed.systemKey &&
      !PACKING_PRESET_MODULES.some((m) => m.id === parsed.systemKey)
    ) {
      return { success: false, error: "Unbekanntes Standard-Modul." }
    }

    const normalizedItems = parsed.items.map((item, idx) => ({
      category: item.category.trim(),
      title: item.title.trim(),
      amount: item.quantityRule === "FIXED" ? item.amount : 1,
      unit: item.unit?.trim() || null,
      order: idx,
      isShared: item.isShared,
      luggageType: item.luggageType || null,
      quantityRule: item.quantityRule,
    }))

    const template = await prisma.$transaction(async (tx) => {
      const existing = parsed.systemKey
        ? await tx.packingTemplate.findFirst({
            where: { systemKey: parsed.systemKey },
            orderBy: { updatedAt: "desc" },
            select: { id: true },
          })
        : parsed.templateId
        ? await tx.packingTemplate.findUnique({
            where: { id: parsed.templateId },
            select: { id: true },
          })
        : null

      if (existing) {
        if (parsed.systemKey) {
          await tx.packingTemplate.deleteMany({
            where: { systemKey: parsed.systemKey, NOT: { id: existing.id } },
          })
        }
        await tx.packingTemplate.update({
          where: { id: existing.id },
          data: {
            name: parsed.name.trim(),
            description: parsed.description?.trim() || null,
            travelType: parsed.travelType?.trim() || null,
          },
        })
        await tx.packingTemplateItem.deleteMany({
          where: { templateId: existing.id },
        })
        if (normalizedItems.length > 0) {
          await tx.packingTemplateItem.createMany({
            data: normalizedItems.map((item) => ({
              ...item,
              templateId: existing.id,
            })),
          })
        }
        return tx.packingTemplate.findUniqueOrThrow({
          where: { id: existing.id },
          include: { items: { orderBy: { order: "asc" } } },
        })
      }

      return tx.packingTemplate.create({
        data: {
          systemKey: parsed.systemKey || null,
          name: parsed.name.trim(),
          description: parsed.description?.trim() || null,
          travelType: parsed.travelType?.trim() || null,
          icon: "layers",
          items: { create: normalizedItems },
        },
        include: { items: { orderBy: { order: "asc" } } },
      })
    })

    revalidatePath("/packing")
    return { success: true, data: template }
  } catch (error: any) {
    console.error("Fehler beim Speichern des Vorlagen-Moduls:", error)
    return { success: false, error: error.message || "Vorlagen-Modul konnte nicht gespeichert werden." }
  }
}

export async function resetSystemPackingModule(systemKey: string) {
  try {
    if (!PACKING_PRESET_MODULES.some((m) => m.id === systemKey)) {
      return { success: false, error: "Unbekanntes Standard-Modul." }
    }
    await prisma.packingTemplate.deleteMany({ where: { systemKey } })
    revalidatePath("/packing")
    return { success: true }
  } catch (error: any) {
    console.error("Fehler beim Zurücksetzen des Standard-Moduls:", error)
    return { success: false, error: error.message || "Standard-Modul konnte nicht zurückgesetzt werden." }
  }
}

export async function deletePackingTemplate(templateId: string) {
  try {
    const existing = await prisma.packingTemplate.findUnique({
      where: { id: templateId },
      select: { id: true, systemKey: true },
    })
    if (!existing) {
      return { success: false, error: "Vorlage nicht gefunden." }
    }
    if (existing.systemKey) {
      return {
        success: false,
        error: "Standard-Module können nur auf den Werkstandard zurückgesetzt werden.",
      }
    }

    await prisma.packingTemplate.delete({ where: { id: templateId } })
    revalidatePath("/packing")
    return { success: true }
  } catch (error: any) {
    console.error("Fehler beim Löschen der Vorlage:", error)
    return { success: false, error: error.message || "Vorlage konnte nicht gelöscht werden." }
  }
}
