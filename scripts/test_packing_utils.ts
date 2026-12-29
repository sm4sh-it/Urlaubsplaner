import {
  calculateEffectivePackingDays,
  calculatePackingStats,
  calculateSmartQuantity,
  filterPackingItems,
  generateItemsFromPresets,
  getFlightWarning,
  groupPackingItemsByLuggage,
  hasFlightTransport,
  parseExternalParticipants,
  parseTransportList,
} from "../src/lib/packingUtils"
import {
  inferQuantityRule,
  resolvePackingModules,
  suggestPresetModuleIds,
} from "../src/lib/packingPresets"
import { buildWhatsAppPackingText } from "../src/lib/packingExportUtils"
import type { PackingTemplate, TripPackingList } from "../src/types"

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    process.exit(1)
  }
  console.log(`PASS: ${message}`)
}

console.log("--- TEST 1: Transport & Externe Teilnehmer Parsing ---")
assert(
  JSON.stringify(parseTransportList("Flugzeug, Mietwagen")) ===
    JSON.stringify(["Flugzeug", "Mietwagen"]),
  "parseTransportList splits comma-separated transport strings"
)
assert(hasFlightTransport("Mietwagen, Flugzeug") === true, "hasFlightTransport detects Flugzeug")
assert(hasFlightTransport("Bahn, Fahrrad") === false, "hasFlightTransport returns false without flight")
assert(
  JSON.stringify(parseExternalParticipants("Oma, Freund; oma, Hund")) ===
    JSON.stringify(["Oma", "Freund", "Hund"]),
  "parseExternalParticipants splits comma/semicolon and deduplicates case-insensitively"
)

console.log("\n--- TEST 2: Effektive Reisetage & Randtage (v1.9.0) ---")
const friToSunFeierabend = calculateEffectivePackingDays({
  startDate: "2026-06-05",
  endDate: "2026-06-07",
  startDayType: "NONE",
  endDayType: "FULL",
})
assert(friToSunFeierabend.calendarDays === 3, `Expected 3 calendarDays, got ${friToSunFeierabend.calendarDays}`)
assert(friToSunFeierabend.nights === 2, `Expected 2 nights, got ${friToSunFeierabend.nights}`)
assert(friToSunFeierabend.effectiveDays === 2, `Expected 2 effectiveDays with NONE start, got ${friToSunFeierabend.effectiveDays}`)

const bothNone = calculateEffectivePackingDays({
  startDate: "2026-06-05",
  endDate: "2026-06-08",
  startDayType: "NONE",
  endDayType: "NONE",
})
assert(bothNone.effectiveDays === 2, `Expected 2 effectiveDays when start & end are NONE, got ${bothNone.effectiveDays}`)

const singleDay = calculateEffectivePackingDays({
  startDate: "2026-06-05",
  endDate: "2026-06-05",
  startDayType: "NONE",
  endDayType: "NONE",
})
assert(singleDay.effectiveDays === 1, `Single day trip stays at least 1 effectiveDay, got ${singleDay.effectiveDays}`)

console.log("\n--- TEST 3: Smart Quantity mit Profil-Puffern ---")
assert(
  calculateSmartQuantity("LAUNDRY", 1, 7, { laundryBuffer: 3, shirtBuffer: 1 }) === 10,
  "LAUNDRY applies custom laundryBuffer (7 + 3 = 10)"
)
assert(
  calculateSmartQuantity("SHIRT", 1, 7, { laundryBuffer: 3, shirtBuffer: 1 }) === 8,
  "SHIRT applies custom shirtBuffer (7 + 1 = 8)"
)
assert(
  calculateSmartQuantity("SHIRT", 1, 14, { shirtBuffer: 4 }) === 18,
  "SHIRT supports generous buffers for 14+ day trips (14 + 4 = 18)"
)
assert(
  calculateSmartQuantity("FIXED", 2, 10, { laundryBuffer: 5 }) === 2,
  "FIXED keeps baseAmount"
)

console.log("\n--- TEST 4: Preset-Vorselektion ---")
const beachWorkation = suggestPresetModuleIds({
  travelType: "Strandurlaub",
  tripType: "Urlaub",
  secondaryType: "M",
  transport: "Flugzeug, Mietwagen",
})
assert(beachWorkation.includes("basis"), "Preset includes basis")
assert(beachWorkation.includes("strand"), "Preset includes strand for Strandurlaub")
assert(beachWorkation.includes("workation"), "Preset includes workation for secondaryType=M")
assert(beachWorkation.includes("auto"), "Preset includes auto for Mietwagen")

console.log("\n--- TEST 5: Generierung mit ALLE_FERIEN-Filter & individuellen Puffern ---")
const generated = generateItemsFromPresets({
  presetModuleIds: ["basis", "strand"],
  participants: [
    { profileId: "ALLE_FERIEN", name: "Alle Ferien", laundryBuffer: 99, shirtBuffer: 99 },
    { profileId: "p1", name: "Jan", laundryBuffer: 2, shirtBuffer: 4 },
    { profileId: "p2", name: "Lisa", laundryBuffer: 3, shirtBuffer: 1 },
  ],
  effectiveDays: 7,
})
const sunscreens = generated.filter((i) => i.title === "Sonnencreme LSF 50")
assert(sunscreens.length === 1 && sunscreens[0].isShared && sunscreens[0].assigneeIndex === null, "Shared sunscreen created once and unassigned")

const underwear = generated.filter((i) => i.title === "Unterwäsche")
assert(underwear.length === 2, `ALLE_FERIEN excluded: expected 2 underwear rows, got ${underwear.length}`)
assert(underwear[0].amount === 9 && underwear[0].assigneeIndex === 0, "Jan gets 7+2=9 underwear")
assert(underwear[1].amount === 10 && underwear[1].assigneeIndex === 1, "Lisa gets 7+3=10 underwear")

const shirts = generated.filter((i) => i.title === "T-Shirts / Oberteile")
assert(shirts[0].amount === 11 && shirts[1].amount === 8, "Individual shirt buffers applied")

console.log("\n--- TEST 6: Flug-Warnungen ---")
assert(
  getFlightWarning({ title: "Powerbank", luggageType: "CHECKED_LUGGAGE" }, true) !== null,
  "Warns for Powerbank in checked luggage on flights"
)
assert(
  getFlightWarning({ title: "Powerbank", luggageType: "CHECKED_LUGGAGE" }, false) === null,
  "No warning when not flying"
)
assert(
  getFlightWarning({ title: "Sonnencreme LSF 50", luggageType: "HAND_LUGGAGE" }, true) !== null,
  "Warns for sunscreen liquid in hand luggage"
)
assert(
  getFlightWarning({ title: "Campingkocher & Gaskartusche", luggageType: "HAND_LUGGAGE" }, true) !== null,
  "Warns for gas canister in hand luggage"
)

console.log("\n--- TEST 7: Stats & Filter ---")
const items = [
  { id: "1", title: "Zahnbürste", notes: null, isPacked: true, needsPurchase: false, isShared: false, assigneeId: "jan" },
  { id: "2", title: "Sonnencreme", notes: "LSF 50", isPacked: false, needsPurchase: true, isShared: true, assigneeId: null },
  { id: "3", title: "Reiseapotheke", notes: null, isPacked: false, needsPurchase: false, isShared: true, assigneeId: "jan" },
  { id: "4", title: "T-Shirts", notes: null, isPacked: false, needsPurchase: false, isShared: false, assigneeId: "lisa" },
]
const stats = calculatePackingStats(items)
assert(stats.total === 4 && stats.packed === 1 && stats.percent === 25, "Basic stats correct")
assert(stats.needsPurchase === 1 && stats.sharedTotal === 2 && stats.unassignedShared === 1, "Purchase & shared stats correct")
assert(
  filterPackingItems(items, { participantId: "jan", mode: "all" }).length === 2,
  "Person filter includes personal + assigned shared items"
)
assert(
  filterPackingItems(items, { participantId: "jan", mode: "unassigned" }).length === 1,
  "Unassigned mode stays visible even when person is selected"
)
assert(
  filterPackingItems(items, { participantId: "ALL", mode: "all", hidePacked: true }).length === 3,
  "hidePacked excludes packed items"
)
assert(
  filterPackingItems(items, { participantId: "ALL", mode: "all", searchQuery: "lsf" }).length === 1,
  "Search matches notes"
)

console.log("\n--- TEST 8: inferQuantityRule & WhatsApp Export ---")
assert(inferQuantityRule("Socken") === "LAUNDRY", "Socken maps to LAUNDRY")
assert(inferQuantityRule("T-Shirts / Oberteile") === "SHIRT", "T-Shirts maps to SHIRT")
assert(inferQuantityRule("Reisepass") === "FIXED", "Reisepass maps to FIXED")

const dummyList: TripPackingList = {
  id: "list-1",
  title: "Mallorca 2026",
  startDate: "2026-08-01",
  endDate: "2026-08-08",
  participants: [
    { id: "jan", packingListId: "list-1", name: "Jan", color: "#0088c2" },
    { id: "lisa", packingListId: "list-1", name: "Lisa", color: "#10b981" },
  ],
  categories: [],
  items: [
    { id: "a", packingListId: "list-1", categoryId: "c1", title: "Sonnencreme", amount: 1, order: 0, isPacked: false, needsPurchase: true, isShared: true, assigneeId: null, createdAt: "", updatedAt: "" },
    { id: "b", packingListId: "list-1", categoryId: "c1", title: "Bluetooth-Box", amount: 1, order: 1, isPacked: true, needsPurchase: false, isShared: true, assigneeId: "jan", createdAt: "", updatedAt: "" },
  ],
  createdAt: "",
  updatedAt: "",
}
const waText = buildWhatsAppPackingText(dummyList, "shared")
assert(waText.includes("Mallorca 2026"), "WhatsApp text includes list title")
assert(waText.includes("*Jan:*") && waText.includes("Bluetooth-Box"), "WhatsApp text groups assigned items")
assert(waText.includes("unzugewiesen") && waText.includes("Sonnencreme"), "WhatsApp text lists unassigned items")

console.log("\n--- TEST 9: resolvePackingModules & System-Override-Generierung ---")
const defaultsOnly = resolvePackingModules([])
assert(defaultsOnly.length === 9, `Expected 9 default system modules, got ${defaultsOnly.length}`)
assert(defaultsOnly.every((m) => m.isSystem && !m.isCustomized), "All untouched system modules marked default")

const dbTemplates: PackingTemplate[] = [
  {
    id: "tpl-basis-override",
    systemKey: "basis",
    name: "Basis (Familie)",
    description: "Eigene Familien-Basis",
    createdAt: "",
    updatedAt: "",
    items: [
      {
        id: "i1",
        templateId: "tpl-basis-override",
        category: "Dokumente & Finanzen",
        title: "Impfpass",
        amount: 1,
        order: 0,
        isShared: false,
        luggageType: "HAND_LUGGAGE",
        quantityRule: "FIXED",
      },
    ],
  },
  {
    id: "tpl-custom-cam",
    systemKey: null,
    name: "Kamera & Drohne",
    description: "Foto-Ausrüstung",
    createdAt: "",
    updatedAt: "",
    items: [
      {
        id: "i2",
        templateId: "tpl-custom-cam",
        category: "Elektronik & Gadgets",
        title: "Drohne & Akkus",
        amount: 1,
        order: 0,
        isShared: true,
        luggageType: "HAND_LUGGAGE",
        quantityRule: "FIXED",
      },
      {
        id: "i3",
        templateId: "tpl-custom-cam",
        category: "Dokumente & Finanzen",
        title: "Impfpass",
        amount: 1,
        order: 1,
        isShared: false,
        luggageType: "HAND_LUGGAGE",
        quantityRule: "FIXED",
      },
    ],
  },
]
const resolved = resolvePackingModules(dbTemplates)
assert(resolved.length === 10, `Expected 9 system + 1 custom = 10 modules, got ${resolved.length}`)
const resolvedBasis = resolved.find((m) => m.id === "basis")
assert(
  Boolean(resolvedBasis && resolvedBasis.isCustomized && resolvedBasis.name === "Basis (Familie)"),
  "Customized basis override replaces factory default metadata"
)
const resolvedCustom = resolved.find((m) => m.id === "tpl-custom-cam")
assert(
  Boolean(resolvedCustom && !resolvedCustom.isSystem && resolvedCustom.name === "Kamera & Drohne"),
  "Custom module appended with isSystem=false"
)

const combinedGenerated = generateItemsFromPresets({
  presetModuleIds: ["basis"],
  systemOverrides: {
    basis: dbTemplates[0].items.map((i) => ({
      category: i.category,
      title: i.title,
      amount: i.amount,
      unit: i.unit ?? null,
      isShared: i.isShared,
      luggageType: i.luggageType ?? null,
      quantityRule: i.quantityRule,
    })),
  },
  customTemplateItems: dbTemplates[1].items.map((i) => ({
    category: i.category,
    title: i.title,
    amount: i.amount,
    unit: i.unit ?? null,
    isShared: i.isShared,
    luggageType: i.luggageType ?? null,
    quantityRule: i.quantityRule,
  })),
  participants: [{ profileId: "p1", name: "Jan" }],
  effectiveDays: 5,
})
assert(
  combinedGenerated.some((i) => i.title === "Impfpass") &&
    !combinedGenerated.some((i) => i.title === "Personalausweis / Reisepass"),
  "systemOverrides replaces factory basis items completely"
)
assert(
  combinedGenerated.filter((i) => i.title === "Impfpass").length === 1,
  "Duplicate items across system override and custom module are deduplicated"
)
assert(
  combinedGenerated.some((i) => i.title === "Drohne & Akkus" && i.isShared),
  "Custom module items merge cleanly with overrides"
)

console.log("\n--- TEST 10: Packort-Gruppierung & alphabetische Sortierung ---")
const luggageSample = [
  { title: "Zahnpasta", isPacked: false, luggageType: "CHECKED_LUGGAGE", order: 0, assignee: { name: "Max" } },
  { title: "Socken", isPacked: true, luggageType: "CHECKED_LUGGAGE", order: 1, assignee: { name: "Anna" } },
  { title: "Socken", isPacked: false, luggageType: "CHECKED_LUGGAGE", order: 2, assignee: { name: "Max" } },
  { title: "Äpfel", isPacked: false, luggageType: "CHECKED_LUGGAGE", order: 3, assignee: null },
  { title: "Buch", isPacked: false, luggageType: "CHECKED_LUGGAGE", order: 4, assignee: null },
  { title: "Reisepass", isPacked: false, luggageType: "HAND_LUGGAGE", order: 0, assignee: null },
  { title: "Sonstiges Teil", isPacked: false, luggageType: null, order: 0, assignee: null },
  { title: "Socken", isPacked: false, luggageType: "CHECKED_LUGGAGE", order: 5, assignee: { name: "Anna" } },
]

const screenGroups = groupPackingItemsByLuggage({
  filteredItems: luggageSample,
  scopedItems: luggageSample,
  sortPackedToBottom: true,
})
assert(
  JSON.stringify(screenGroups.map((g) => g.key)) ===
    JSON.stringify(["CHECKED_LUGGAGE", "HAND_LUGGAGE", "UNSPECIFIED"]),
  "Orders groups CHECKED_LUGGAGE -> HAND_LUGGAGE -> UNSPECIFIED and omits empty ON_BODY"
)
assert(
  JSON.stringify(screenGroups[0].items.map((i) => `${i.title}:${i.assignee?.name ?? "-"}:${i.isPacked ? 1 : 0}`)) ===
    JSON.stringify([
      "Äpfel:-:0",
      "Buch:-:0",
      "Socken:Anna:0",
      "Socken:Max:0",
      "Zahnpasta:Max:0",
      "Socken:Anna:1",
    ]),
  "Screen sort puts unpacked items first in German A-Z order with assignee tie-breaker, packed at bottom"
)
assert(
  screenGroups[0].packedCount === 1 && screenGroups[0].totalCount === 6,
  "Computes packedCount and totalCount per luggage group"
)

const printGroups = groupPackingItemsByLuggage({
  filteredItems: luggageSample,
  scopedItems: luggageSample,
  sortPackedToBottom: false,
})
assert(
  JSON.stringify(printGroups[0].items.map((i) => `${i.title}:${i.assignee?.name ?? "-"}:${i.isPacked ? 1 : 0}`)) ===
    JSON.stringify([
      "Äpfel:-:0",
      "Buch:-:0",
      "Socken:Anna:1",
      "Socken:Anna:0",
      "Socken:Max:0",
      "Zahnpasta:Max:0",
    ]),
  "Print sort stays strictly German A-Z ignoring isPacked"
)

console.log("\nAlle Packlisten-Tests erfolgreich bestanden!")
