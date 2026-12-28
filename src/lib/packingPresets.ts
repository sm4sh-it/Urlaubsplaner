import {
  LuggageType,
  PackingTemplate,
  QuantityRule,
  ResolvedPackingModule,
} from "@/types"

export const QUANTITY_RULE_LABELS: Record<QuantityRule, string> = {
  FIXED: "Feste Menge",
  LAUNDRY: "Tage + Wäsche-Puffer",
  SHIRT: "Tage + Oberteile-Puffer",
}

export interface DefaultPackingCategory {
  name: string
  icon: string
  color: string
  order: number
}

export interface PackingPresetItem {
  category: string
  title: string
  amount: number
  unit?: string
  isShared: boolean
  luggageType?: LuggageType
  quantityRule: QuantityRule
}

export interface PackingPresetModule {
  id: string
  name: string
  description: string
  items: PackingPresetItem[]
}

export const DEFAULT_PACKING_CATEGORIES: DefaultPackingCategory[] = [
  { name: "Dokumente & Finanzen", icon: "file-text", color: "#0088c2", order: 0 },
  { name: "Kleidung & Schuhe", icon: "shirt", color: "#10b981", order: 1 },
  { name: "Hygiene & Kulturbeutel", icon: "droplets", color: "#06b6d4", order: 2 },
  { name: "Reiseapotheke & Gesundheit", icon: "first-aid", color: "#ef4444", order: 3 },
  { name: "Elektronik & Gadgets", icon: "plug", color: "#8b5cf6", order: 4 },
  { name: "Aktivität & Reiseart", icon: "compass", color: "#f59e0b", order: 5 },
  { name: "Vor Abreise / Wohnung", icon: "home", color: "#64748b", order: 6 },
]

export const PACKING_PRESET_MODULES: PackingPresetModule[] = [
  {
    id: "basis",
    name: "Basis",
    description: "Dokumente, Kleidung, Hygiene, Reiseapotheke, Ladekabel und Wohnung-Check.",
    items: [
      { category: "Dokumente & Finanzen", title: "Personalausweis / Reisepass", amount: 1, isShared: false, luggageType: "ON_BODY", quantityRule: "FIXED" },
      { category: "Dokumente & Finanzen", title: "Krankenkassenkarte / Auslandsschutz", amount: 1, isShared: false, luggageType: "ON_BODY", quantityRule: "FIXED" },
      { category: "Dokumente & Finanzen", title: "Kredit- / EC-Karte & etwas Bargeld", amount: 1, isShared: false, luggageType: "ON_BODY", quantityRule: "FIXED" },
      { category: "Dokumente & Finanzen", title: "Führerschein", amount: 1, isShared: false, luggageType: "ON_BODY", quantityRule: "FIXED" },
      { category: "Dokumente & Finanzen", title: "Buchungsunterlagen (offline gespeichert)", amount: 1, isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },

      { category: "Kleidung & Schuhe", title: "Unterwäsche", amount: 1, unit: "Stück", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "LAUNDRY" },
      { category: "Kleidung & Schuhe", title: "Socken", amount: 1, unit: "Paar", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "LAUNDRY" },
      { category: "Kleidung & Schuhe", title: "T-Shirts / Oberteile", amount: 1, unit: "Stück", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "SHIRT" },
      { category: "Kleidung & Schuhe", title: "Hosen / Shorts", amount: 2, unit: "Stück", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Schlafbekleidung", amount: 1, unit: "Set", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Wetterfeste Jacke / Pullover", amount: 1, isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Notfall-Wechselshirt", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },

      { category: "Hygiene & Kulturbeutel", title: "Zahnbürste", amount: 1, isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Hygiene & Kulturbeutel", title: "Zahnpasta", amount: 1, unit: "Tube", isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Hygiene & Kulturbeutel", title: "Duschgel & Shampoo", amount: 1, unit: "Set", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Hygiene & Kulturbeutel", title: "Deo", amount: 1, isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Hygiene & Kulturbeutel", title: "Bürste / Kamm & Haargummis", amount: 1, isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Hygiene & Kulturbeutel", title: "Rasierer", amount: 1, isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },

      { category: "Reiseapotheke & Gesundheit", title: "Reiseapotheke (Schmerzmittel, Pflaster, Desinfektion)", amount: 1, unit: "Set", isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Reiseapotheke & Gesundheit", title: "Persönliche Medikamente", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },

      { category: "Elektronik & Gadgets", title: "Smartphone & Ladekabel", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Elektronik & Gadgets", title: "Powerbank", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Elektronik & Gadgets", title: "Kopfhörer", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Elektronik & Gadgets", title: "Mehrfachstecker / Ladegerät", amount: 1, isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Elektronik & Gadgets", title: "Reiseadapter", amount: 1, isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },

      { category: "Vor Abreise / Wohnung", title: "Fenster schließen & Heizung absenken", amount: 1, isShared: true, quantityRule: "FIXED" },
      { category: "Vor Abreise / Wohnung", title: "Müll rausbringen & Kühlschrank prüfen", amount: 1, isShared: true, quantityRule: "FIXED" },
      { category: "Vor Abreise / Wohnung", title: "Blumen gießen / Nachbarn informieren", amount: 1, isShared: true, quantityRule: "FIXED" },
      { category: "Vor Abreise / Wohnung", title: "Offline-Karten herunterladen", amount: 1, isShared: false, quantityRule: "FIXED" },
    ],
  },
  {
    id: "strand",
    name: "Strand & Baden",
    description: "Badesachen, Sonnenschutz und Strandausrüstung.",
    items: [
      { category: "Kleidung & Schuhe", title: "Badesachen", amount: 2, unit: "Stück", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Flip-Flops / Badeschuhe", amount: 1, unit: "Paar", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Sonnenhut / Cap", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Hygiene & Kulturbeutel", title: "Sonnencreme LSF 50", amount: 1, unit: "Flasche", isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Hygiene & Kulturbeutel", title: "After-Sun-Lotion", amount: 1, unit: "Flasche", isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Strandtuch / Mikrofasertuch", amount: 1, isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Sonnenbrille", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Schnorchelbrille / Drybag", amount: 1, isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Sonnenschirm / Strandmuschel", amount: 1, isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Kühlbox / Kühltasche", amount: 1, isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
    ],
  },
  {
    id: "wandern",
    name: "Wandern & Outdoor",
    description: "Funktionskleidung, Schuhe und Touren-Ausrüstung.",
    items: [
      { category: "Kleidung & Schuhe", title: "Wanderschuhe (eingelaufen)", amount: 1, unit: "Paar", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Funktionssocken", amount: 3, unit: "Paar", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Regenjacke / Hardshell", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Fleece / Midlayer", amount: 1, isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Reiseapotheke & Gesundheit", title: "Blasenpflaster", amount: 1, unit: "Packung", isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Reiseapotheke & Gesundheit", title: "Zeckenzange / Zeckenkarte", amount: 1, isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Reiseapotheke & Gesundheit", title: "Erste-Hilfe-Set Outdoor", amount: 1, isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Tagesrucksack", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Trinkflasche / Trinkblase", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Wanderstöcke", amount: 1, unit: "Paar", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Wanderkarte / Kompass", amount: 1, isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
    ],
  },
  {
    id: "staedtetrip",
    name: "Städtetrip",
    description: "Bequem unterwegs in der Stadt mit Tagesrucksack.",
    items: [
      { category: "Dokumente & Finanzen", title: "Museumspässe / Tickets", amount: 1, isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Bequeme Sneaker", amount: 1, unit: "Paar", isShared: false, luggageType: "ON_BODY", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Kompakter Tagesrucksack", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Kleiner Regenschirm", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Reiseführer", amount: 1, isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
    ],
  },
  {
    id: "camping",
    name: "Camping & Vanlife",
    description: "Schlafen, Kochen und Werkzeug für draußen.",
    items: [
      { category: "Aktivität & Reiseart", title: "Zelt", amount: 1, isShared: true, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Isomatte", amount: 1, isShared: false, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Schlafsack", amount: 1, isShared: false, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Camping-Kissen", amount: 1, isShared: false, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Stirnlampe", amount: 1, isShared: false, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Klappstuhl", amount: 1, isShared: false, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Campingkocher & Gaskartusche", amount: 1, unit: "Set", isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Campinggeschirr & Besteck", amount: 1, unit: "Set", isShared: true, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Spülschwamm & Spüli", amount: 1, unit: "Set", isShared: true, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Panzertape & Werkzeug", amount: 1, unit: "Set", isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
    ],
  },
  {
    id: "ski",
    name: "Ski & Wintersport",
    description: "Warme Schichten, Schutzausrüstung und Pisten-Basics.",
    items: [
      { category: "Kleidung & Schuhe", title: "Skijacke & Skihose", amount: 1, unit: "Set", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Merino-Skiunterwäsche", amount: 2, unit: "Set", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Skisocken", amount: 3, unit: "Paar", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Handschuhe, Mütze / Buff", amount: 1, unit: "Set", isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Hygiene & Kulturbeutel", title: "Lippenbalsam mit LSF", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Skibrille & Skihelm", amount: 1, unit: "Set", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Skiwachs / Kantenschleifer", amount: 1, isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Thermoskanne", amount: 1, isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
    ],
  },
  {
    id: "wellness",
    name: "Wellness",
    description: "Entspannung für Therme, Spa und ruhige Tage.",
    items: [
      { category: "Kleidung & Schuhe", title: "Badebekleidung", amount: 2, unit: "Stück", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Badeschlappen", amount: 1, unit: "Paar", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Kleidung & Schuhe", title: "Bequeme Lounge-Kleidung", amount: 1, unit: "Set", isShared: false, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Buch / E-Reader", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Kartenspiele", amount: 1, isShared: true, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
    ],
  },
  {
    id: "auto",
    name: "Auto & Roadtrip",
    description: "Sicherheit, Komfort und Verpflegung für lange Fahrten.",
    items: [
      { category: "Aktivität & Reiseart", title: "Warnweste", amount: 1, isShared: false, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Nackenkissen", amount: 1, isShared: false, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Parkscheibe", amount: 1, isShared: true, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Kfz-Ladekabel / USB-Adapter", amount: 1, isShared: true, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Handyhalterung fürs Auto", amount: 1, isShared: true, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Kofferraum-Organizer", amount: 1, isShared: true, quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Verpflegung & Snacks für unterwegs", amount: 1, isShared: true, quantityRule: "FIXED" },
    ],
  },
  {
    id: "workation",
    name: "Workation & Mobiles Arbeiten",
    description: "Laptop, Adapter und Zubehör für produktive Tage unterwegs.",
    items: [
      { category: "Elektronik & Gadgets", title: "Laptop & Netzteil", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Elektronik & Gadgets", title: "Maus", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Elektronik & Gadgets", title: "USB-C / HDMI-Adapter", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Elektronik & Gadgets", title: "Noise-Cancelling-Headset", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
      { category: "Elektronik & Gadgets", title: "Mehrfachsteckdose", amount: 1, isShared: true, luggageType: "CHECKED_LUGGAGE", quantityRule: "FIXED" },
      { category: "Aktivität & Reiseart", title: "Notizbuch & Stift", amount: 1, isShared: false, luggageType: "HAND_LUGGAGE", quantityRule: "FIXED" },
    ],
  },
]

const TRAVEL_TYPE_TO_MODULE: Record<string, string> = {
  Strandurlaub: "strand",
  Wanderurlaub: "wandern",
  Aktivurlaub: "wandern",
  "Städtetrip": "staedtetrip",
  Skiurlaub: "ski",
  Wellness: "wellness",
  Roadtrip: "auto",
  Camping: "camping",
}

export function suggestPresetModuleIds(context: {
  travelType?: string | null
  tripType?: string | null
  secondaryType?: string | null
  transport?: string | null
}): string[] {
  const selected = new Set<string>(["basis"])

  if (context.travelType && TRAVEL_TYPE_TO_MODULE[context.travelType]) {
    selected.add(TRAVEL_TYPE_TO_MODULE[context.travelType])
  }

  if (context.tripType === "Mobiles Arbeiten" || context.secondaryType === "M") {
    selected.add("workation")
  }

  const transportTokens = (context.transport ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  if (
    transportTokens.includes("eigenes auto") ||
    transportTokens.includes("mietwagen")
  ) {
    selected.add("auto")
  }

  return Array.from(selected)
}

export function inferQuantityRule(title: string): QuantityRule {
  const t = title.trim().toLowerCase()
  if (
    t.includes("unterwäsche") ||
    t.includes("unterhose") ||
    t.includes("boxershort") ||
    t.includes("socke") ||
    t.includes("socken")
  ) {
    return "LAUNDRY"
  }
  if (
    t.includes("t-shirt") ||
    t.includes("tshirt") ||
    t.includes("oberteil") ||
    t.includes("hemd") ||
    t.includes("bluse")
  ) {
    return "SHIRT"
  }
  return "FIXED"
}

export function resolvePackingModules(
  dbTemplates: PackingTemplate[]
): ResolvedPackingModule[] {
  const overrideBySystemKey = new Map<string, PackingTemplate>()
  const customTemplates: PackingTemplate[] = []

  for (const tpl of dbTemplates) {
    if (tpl.systemKey) {
      if (!overrideBySystemKey.has(tpl.systemKey)) {
        overrideBySystemKey.set(tpl.systemKey, tpl)
      }
    } else {
      customTemplates.push(tpl)
    }
  }

  const systemModules: ResolvedPackingModule[] = PACKING_PRESET_MODULES.map((mod) => {
    const override = overrideBySystemKey.get(mod.id)
    if (override) {
      return {
        id: mod.id,
        templateId: override.id,
        systemKey: mod.id,
        isSystem: true,
        isCustomized: true,
        name: override.name,
        description: override.description ?? mod.description,
        travelType: override.travelType ?? null,
        items: override.items.map((item) => ({
          category: item.category,
          title: item.title,
          amount: item.amount,
          unit: item.unit ?? null,
          isShared: item.isShared,
          luggageType: item.luggageType ?? null,
          quantityRule: item.quantityRule,
        })),
      }
    }

    return {
      id: mod.id,
      templateId: null,
      systemKey: mod.id,
      isSystem: true,
      isCustomized: false,
      name: mod.name,
      description: mod.description,
      travelType: null,
      items: mod.items.map((item) => ({
        category: item.category,
        title: item.title,
        amount: item.amount,
        unit: item.unit ?? null,
        isShared: item.isShared,
        luggageType: item.luggageType ?? null,
        quantityRule: item.quantityRule,
      })),
    }
  })

  const customModules: ResolvedPackingModule[] = customTemplates.map((tpl) => ({
    id: tpl.id,
    templateId: tpl.id,
    systemKey: null,
    isSystem: false,
    isCustomized: false,
    name: tpl.name,
    description: tpl.description ?? "",
    travelType: tpl.travelType ?? null,
    items: tpl.items.map((item) => ({
      category: item.category,
      title: item.title,
      amount: item.amount,
      unit: item.unit ?? null,
      isShared: item.isShared,
      luggageType: item.luggageType ?? null,
      quantityRule: item.quantityRule,
    })),
  }))

  return [...systemModules, ...customModules]
}
