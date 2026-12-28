import { prisma } from "../src/lib/prisma"

async function main() {
  console.log("Starte Seeding von realistischen Beispieldaten (v2.0.0)...")

  // 1. Clean existing demo data (HolidayCache & VacationCache bleiben erhalten!)
  await prisma.packingItem.deleteMany()
  await prisma.packingCategory.deleteMany()
  await prisma.packingParticipant.deleteMany()
  await prisma.tripPackingList.deleteMany()
  await prisma.packingTemplateItem.deleteMany()
  await prisma.packingTemplate.deleteMany()

  await prisma.expenseSplit.deleteMany()
  await prisma.budgetExpense.deleteMany()
  await prisma.budgetCategory.deleteMany()
  await prisma.budgetParticipant.deleteMany()
  await prisma.tripBudget.deleteMany()
  await prisma.entry.deleteMany()
  await prisma.trip.deleteMany()
  await prisma.profileYearOverride.deleteMany()
  await prisma.profile.deleteMany()

  // 2. Create Profiles
  const profileMax = await prisma.profile.create({
    data: {
      name: "Max Mustermann",
      color: "#10b981", // Emerald
      annualLeave: 30,
      remainingLeave: 2.5,
      additionalLeave: 0,
      remainingLeaveExpiryDate: "03-31",
      stateCode: "NW",
      startYear: 2026,
      workingDays: "1,2,3,4,5",
      packingLaundryBuffer: 2,
      packingShirtBuffer: 2,
    },
  })

  const profileSarah = await prisma.profile.create({
    data: {
      name: "Sarah Schmidt",
      color: "#0ea5e9", // Sky
      annualLeave: 28,
      remainingLeave: 0,
      additionalLeave: 1,
      remainingLeaveExpiryDate: "03-31",
      stateCode: "NW",
      startYear: 2026,
      workingDays: "1,2,3,4,5",
      packingLaundryBuffer: 2,
      packingShirtBuffer: 2,
    },
  })

  const profileJonas = await prisma.profile.create({
    data: {
      name: "Jonas Weber",
      color: "#8b5cf6", // Purple
      annualLeave: 30,
      remainingLeave: 4.0,
      additionalLeave: 0,
      remainingLeaveExpiryDate: "03-31",
      stateCode: "BY",
      startYear: 2026,
      workingDays: "1,2,3,4,5",
      packingLaundryBuffer: 2,
      packingShirtBuffer: 2,
    },
  })

  console.log("✓ 3 Profile erstellt (Max, Sarah, Jonas)")

  // 3. Create Trips (2026 & anstehende 2027-Reisen)
  const tripRom = await prisma.trip.create({
    data: {
      title: "Städtetrip Rom",
      startDate: "2026-04-18",
      endDate: "2026-04-22",
      duration: 5,
      type: "Urlaub",
      status: "Abgeschlossen",
      location: "Rom",
      country: "Italien",
      travelType: "Städtetrip",
      transport: "Flugzeug",
      budget: 1500,
      cost: 1451,
      notes: "Kolosseum-Tour, Vatikanische Museen und Restaurantbesuche in Trastevere.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileSarah.id }, { id: profileJonas.id }],
      },
    },
  })

  const tripMallorca = await prisma.trip.create({
    data: {
      title: "Sommerurlaub Mallorca",
      startDate: "2026-07-10",
      endDate: "2026-07-25",
      duration: 16,
      type: "Urlaub",
      status: "Abgeschlossen",
      location: "Palma de Mallorca",
      country: "Spanien",
      travelType: "Strandurlaub",
      transport: "Flugzeug",
      startDayType: "NONE", // Feierabend-Abreise am Freitag
      budget: 2800,
      cost: 2450,
      notes: "Finca im Landesinneren mit Pool gemietet. Mietwagen ab Flughafen Palma.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileSarah.id }],
      },
    },
  })

  await prisma.trip.create({
    data: {
      title: "Workation Lissabon",
      startDate: "2026-09-07",
      endDate: "2026-09-11",
      duration: 5,
      type: "Urlaub",
      status: "Abgeschlossen",
      location: "Lissabon",
      country: "Portugal",
      travelType: "Städtetrip",
      transport: "Flugzeug",
      isHalfDay: true,
      halfDayType: "NACHMITTAG",
      secondaryType: "M", // Vormittags Mobiles Arbeiten, nachmittags frei
      budget: 950,
      cost: 890,
      notes: "Vormittags aus dem Coworking-Space gearbeitet, nachmittags Stadt erkundet.",
      profiles: {
        connect: [{ id: profileMax.id }],
      },
    },
  })

  await prisma.trip.create({
    data: {
      title: "Herbsturlaub Meran",
      startDate: "2026-10-26",
      endDate: "2026-10-30",
      duration: 5,
      type: "Urlaub",
      status: "Abgeschlossen",
      location: "Meran",
      country: "Italien",
      travelType: "Wanderurlaub",
      transport: "Auto",
      budget: 1100,
      cost: 980,
      notes: "Törggelen und Herbstwanderungen im Passeiertal.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileSarah.id }],
      },
    },
  })

  await prisma.trip.create({
    data: {
      title: "Silvester-Trip Prag",
      startDate: "2026-12-28",
      endDate: "2026-12-31",
      duration: 4,
      type: "Urlaub",
      status: "In Planung",
      location: "Prag",
      country: "Tschechien",
      travelType: "Städtetrip",
      transport: "Bahn",
      budget: 800,
      notes: "Altstadt, Karlsbrücke und Silvesterabend am Fluss.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileSarah.id }],
      },
    },
  })

  const tripSki = await prisma.trip.create({
    data: {
      title: "Skiurlaub Zillertal",
      startDate: "2026-12-19",
      endDate: "2026-12-26",
      duration: 8,
      type: "Urlaub",
      status: "Gebucht",
      location: "Mayrhofen",
      country: "Österreich",
      travelType: "Skiurlaub",
      transport: "Auto",
      budget: 2200,
      notes: "Chalet direkt an der Piste reserviert.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileJonas.id }],
      },
    },
  })

  // Upcoming 2027 Trips
  const tripSuedtirol = await prisma.trip.create({
    data: {
      title: "Osterurlaub Südtirol",
      startDate: "2027-03-27",
      endDate: "2027-04-03",
      duration: 8,
      type: "Urlaub",
      status: "Gebucht",
      location: "Brixen",
      country: "Italien",
      travelType: "Wanderurlaub",
      transport: "Auto",
      startDayType: "NONE",
      budget: 1600,
      notes: "Ferienwohnung mit Blick auf die Plose. Wanderschuhe nicht vergessen.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileSarah.id }],
      },
    },
  })

  await prisma.trip.create({
    data: {
      title: "Städtetrip Kopenhagen",
      startDate: "2027-05-14",
      endDate: "2027-05-17",
      duration: 4,
      type: "Urlaub",
      status: "In Planung",
      location: "Kopenhagen",
      country: "Dänemark",
      travelType: "Städtetrip",
      transport: "Bahn",
      budget: 950,
      notes: "Anreise mit dem ICE über Hamburg. Fahrräder vor Ort leihen.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileSarah.id }],
      },
    },
  })

  const tripKreta = await prisma.trip.create({
    data: {
      title: "Sommerurlaub Kreta",
      startDate: "2027-07-10",
      endDate: "2027-07-24",
      duration: 15,
      type: "Urlaub",
      status: "Gebucht",
      location: "Chania",
      country: "Griechenland",
      travelType: "Strandurlaub",
      transport: "Flugzeug",
      budget: 3100,
      externalParticipants: "Lena",
      notes: "Strandhaus in Westkreta mit Freunden. Mietwagen ab Flughafen Chania.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileSarah.id }, { id: profileJonas.id }],
      },
    },
  })

  await prisma.trip.create({
    data: {
      title: "Roadtrip Schottland",
      startDate: "2027-09-18",
      endDate: "2027-09-28",
      duration: 11,
      type: "Urlaub",
      status: "Idee",
      location: "Highlands",
      country: "Großbritannien",
      travelType: "Rundreise",
      transport: "Auto",
      budget: 2400,
      notes: "North Coast 500 mit Fokus auf Isle of Skye und Loch Ness.",
      profiles: {
        connect: [{ id: profileMax.id }, { id: profileJonas.id }],
      },
    },
  })

  console.log("✓ 10 Reisen angelegt (6 in 2026, 4 in 2027)")

  // 4. Create Calendar Entries (2026, ohne Überschneidung mit Trips derselben Person)
  const entriesData: { date: string; type: string; profileId: string }[] = []

  // Max Entries (freie Tage außerhalb von Rom, Mallorca, Lissabon, Herbst-Idee, Ski)
  entriesData.push(
    { date: "2026-02-09", type: "K", profileId: profileMax.id },
    { date: "2026-02-10", type: "K", profileId: profileMax.id },
    { date: "2026-03-20", type: "Ü", profileId: profileMax.id },
    { date: "2026-05-15", type: "U", profileId: profileMax.id }, // Brückentag nach Christi Himmelfahrt
    { date: "2026-06-12", type: "M", profileId: profileMax.id },
    { date: "2026-06-19", type: "M", profileId: profileMax.id },
    { date: "2026-08-07", type: "5", profileId: profileMax.id }, // M/2
    { date: "2026-09-14", type: "B", profileId: profileMax.id }, // Bildungsurlaub
    { date: "2026-09-15", type: "B", profileId: profileMax.id },
    { date: "2026-09-16", type: "B", profileId: profileMax.id },
    { date: "2026-09-17", type: "B", profileId: profileMax.id },
    { date: "2026-09-18", type: "B", profileId: profileMax.id },
    { date: "2026-10-02", type: "2", profileId: profileMax.id }, // U/2
    { date: "2026-11-16", type: "S", profileId: profileMax.id }  // Sonderurlaub
  )

  // Sarah Entries (freie Tage außerhalb von Rom, Mallorca, Herbst-Idee)
  entriesData.push(
    { date: "2026-05-08", type: "M", profileId: profileSarah.id },
    { date: "2026-05-22", type: "M", profileId: profileSarah.id },
    { date: "2026-06-05", type: "U", profileId: profileSarah.id },
    { date: "2026-10-12", type: "D", profileId: profileSarah.id },
    { date: "2026-10-13", type: "D", profileId: profileSarah.id },
    { date: "2026-10-14", type: "D", profileId: profileSarah.id }
  )

  // Jonas Entries (freie Tage außerhalb von Rom, Ski)
  const jonasSummer = [
    "2026-08-03", "2026-08-04", "2026-08-05", "2026-08-06", "2026-08-07",
    "2026-08-10", "2026-08-11", "2026-08-12", "2026-08-13", "2026-08-14",
  ]
  jonasSummer.forEach((d) => entriesData.push({ date: d, type: "U", profileId: profileJonas.id }))

  await prisma.entry.createMany({ data: entriesData })
  console.log(`✓ ${entriesData.length} Kalendereinträge generiert`)

  // 5. Create Detailed Trip Budget (Städtetrip Rom)
  const budgetRom = await prisma.tripBudget.create({
    data: {
      name: "Städtetrip Rom",
      currency: "EUR",
      totalBudget: 1500,
      startDate: "2026-04-18",
      endDate: "2026-04-22",
      tripId: tripRom.id,
    },
  })

  const catUnterkunft = await prisma.budgetCategory.create({
    data: { budgetId: budgetRom.id, name: "Unterkunft", icon: "home", color: "#3b82f6" },
  })
  const catTransport = await prisma.budgetCategory.create({
    data: { budgetId: budgetRom.id, name: "Transport", icon: "plane", color: "#0ea5e9" },
  })
  const catEssen = await prisma.budgetCategory.create({
    data: { budgetId: budgetRom.id, name: "Verpflegung", icon: "utensils", color: "#10b981" },
  })
  const catAktivitaeten = await prisma.budgetCategory.create({
    data: { budgetId: budgetRom.id, name: "Aktivitäten", icon: "compass", color: "#f59e0b" },
  })
  const catShopping = await prisma.budgetCategory.create({
    data: { budgetId: budgetRom.id, name: "Shopping", icon: "shopping-bag", color: "#ec4899" },
  })
  const catAusgleich = await prisma.budgetCategory.create({
    data: { budgetId: budgetRom.id, name: "Ausgleich", icon: "arrow-right-left", color: "#06b6d4" },
  })
  await prisma.budgetCategory.create({
    data: { budgetId: budgetRom.id, name: "Sonstiges", icon: "receipt", color: "#64748b" },
  })

  const partMax = await prisma.budgetParticipant.create({
    data: { budgetId: budgetRom.id, profileId: profileMax.id, name: "Max", color: profileMax.color },
  })
  const partSarah = await prisma.budgetParticipant.create({
    data: { budgetId: budgetRom.id, profileId: profileSarah.id, name: "Sarah", color: profileSarah.color },
  })
  const partJonas = await prisma.budgetParticipant.create({
    data: { budgetId: budgetRom.id, profileId: profileJonas.id, name: "Jonas", color: profileJonas.color },
  })

  async function addExpense(
    title: string,
    amount: number,
    date: string,
    catId: string,
    payerId: string,
    participants: (typeof partMax)[],
    notes?: string
  ) {
    const exp = await prisma.budgetExpense.create({
      data: {
        budgetId: budgetRom.id,
        title,
        amount,
        date,
        categoryId: catId,
        payerId,
        notes: notes || null,
      },
    })

    const share = amount / participants.length
    for (const p of participants) {
      await prisma.expenseSplit.create({
        data: {
          expenseId: exp.id,
          participantId: p.id,
          amount: share,
        },
      })
    }
    return exp
  }

  await addExpense("Boutique Hotel Trastevere (4 Nächte)", 680, "2026-04-18", catUnterkunft.id, partMax.id, [partMax, partSarah, partJonas], "Zentrales Apartment mit Frühstück")
  await addExpense("Eurowings Flüge Hin & Zurück", 390, "2026-04-18", catTransport.id, partSarah.id, [partMax, partSarah, partJonas], "Inklusive 23kg Aufgabegepäck")
  await addExpense("Abendessen Trattoria da Enzo", 145, "2026-04-19", catEssen.id, partJonas.id, [partMax, partSarah, partJonas], "Pasta & Hauswein")
  await addExpense("Kolosseum & Forum Romanum Führung", 105, "2026-04-20", catAktivitaeten.id, partMax.id, [partMax, partSarah, partJonas], "Skip-the-line Tickets")
  await addExpense("Vatikanische Museen & Sixtinische Kapelle", 84, "2026-04-21", catAktivitaeten.id, partJonas.id, [partMax, partSarah, partJonas])
  await addExpense("Gelato & Espresso Pause", 24, "2026-04-21", catEssen.id, partSarah.id, [partMax, partSarah, partJonas])
  await addExpense("Flughafentransfer Leonardo Express", 42, "2026-04-22", catTransport.id, partMax.id, [partMax, partSarah, partJonas])
  await addExpense("Souvenirs & Spezialitäten", 65, "2026-04-22", catShopping.id, partSarah.id, [partSarah], "Persönlicher Einkauf Sarah")
  await addExpense("Ausgleich: Jonas an Max", 60, "2026-04-22", catAusgleich.id, partJonas.id, [partMax], "Teilweiser Saldenausgleich via PayPal")

  // 6. Create Second Budget (Mallorca)
  const budgetMallorca = await prisma.tripBudget.create({
    data: {
      name: "Sommerurlaub Mallorca",
      currency: "EUR",
      totalBudget: 2800,
      startDate: "2026-07-10",
      endDate: "2026-07-25",
      tripId: tripMallorca.id,
    },
  })

  const pMallorcaMax = await prisma.budgetParticipant.create({
    data: { budgetId: budgetMallorca.id, profileId: profileMax.id, name: "Max", color: profileMax.color },
  })
  const pMallorcaSarah = await prisma.budgetParticipant.create({
    data: { budgetId: budgetMallorca.id, profileId: profileSarah.id, name: "Sarah", color: profileSarah.color },
  })

  const mCatUnterkunft = await prisma.budgetCategory.create({
    data: { budgetId: budgetMallorca.id, name: "Unterkunft", icon: "home", color: "#3b82f6" },
  })
  const mCatTransport = await prisma.budgetCategory.create({
    data: { budgetId: budgetMallorca.id, name: "Transport", icon: "plane", color: "#0ea5e9" },
  })
  await prisma.budgetCategory.create({
    data: { budgetId: budgetMallorca.id, name: "Verpflegung", icon: "utensils", color: "#10b981" },
  })
  await prisma.budgetCategory.create({
    data: { budgetId: budgetMallorca.id, name: "Ausgleich", icon: "arrow-right-left", color: "#06b6d4" },
  })

  const mExp1 = await prisma.budgetExpense.create({
    data: {
      budgetId: budgetMallorca.id,
      title: "Finca Santanyí (15 Nächte)",
      amount: 1650,
      date: "2026-07-10",
      categoryId: mCatUnterkunft.id,
      payerId: pMallorcaMax.id,
    },
  })
  await prisma.expenseSplit.createMany({
    data: [
      { expenseId: mExp1.id, participantId: pMallorcaMax.id, amount: 825 },
      { expenseId: mExp1.id, participantId: pMallorcaSarah.id, amount: 825 },
    ],
  })

  const mExp2 = await prisma.budgetExpense.create({
    data: {
      budgetId: budgetMallorca.id,
      title: "Direktflüge Palma",
      amount: 480,
      date: "2026-07-10",
      categoryId: mCatTransport.id,
      payerId: pMallorcaSarah.id,
    },
  })
  await prisma.expenseSplit.createMany({
    data: [
      { expenseId: mExp2.id, participantId: pMallorcaMax.id, amount: 240 },
      { expenseId: mExp2.id, participantId: pMallorcaSarah.id, amount: 240 },
    ],
  })

  const mExp3 = await prisma.budgetExpense.create({
    data: {
      budgetId: budgetMallorca.id,
      title: "Mietwagen SUV ab PMI",
      amount: 320,
      date: "2026-07-10",
      categoryId: mCatTransport.id,
      payerId: pMallorcaMax.id,
    },
  })
  await prisma.expenseSplit.createMany({
    data: [
      { expenseId: mExp3.id, participantId: pMallorcaMax.id, amount: 160 },
      { expenseId: mExp3.id, participantId: pMallorcaSarah.id, amount: 160 },
    ],
  })

  console.log("✓ Budgets und Belege für Rom und Mallorca angelegt")

  // 7. Create 3 Packing Lists (Kreta inkl. Flug-Warnungen & Unzugewiesen, Südtirol, Ski)
  const kretaList = await prisma.tripPackingList.create({
    data: {
      tripId: tripKreta.id,
      title: "Sommerurlaub Kreta",
      startDate: "2027-07-10",
      endDate: "2027-07-24",
      travelType: "Strandurlaub",
      transport: "Flugzeug",
    },
  })

  const kpMax = await prisma.packingParticipant.create({
    data: { packingListId: kretaList.id, profileId: profileMax.id, name: "Max", color: profileMax.color },
  })
  const kpSarah = await prisma.packingParticipant.create({
    data: { packingListId: kretaList.id, profileId: profileSarah.id, name: "Sarah", color: profileSarah.color },
  })
  const kpJonas = await prisma.packingParticipant.create({
    data: { packingListId: kretaList.id, profileId: profileJonas.id, name: "Jonas", color: profileJonas.color },
  })
  await prisma.packingParticipant.create({
    data: { packingListId: kretaList.id, profileId: null, name: "Lena", color: "#f59e0b" },
  })

  const kcDocs = await prisma.packingCategory.create({
    data: { packingListId: kretaList.id, name: "Dokumente & Finanzen", icon: "file-text", color: "#0088c2", order: 0 },
  })
  const kcClothes = await prisma.packingCategory.create({
    data: { packingListId: kretaList.id, name: "Kleidung & Schuhe", icon: "shirt", color: "#10b981", order: 1 },
  })
  const kcHygiene = await prisma.packingCategory.create({
    data: { packingListId: kretaList.id, name: "Hygiene & Kulturbeutel", icon: "droplets", color: "#06b6d4", order: 2 },
  })
  const kcHealth = await prisma.packingCategory.create({
    data: { packingListId: kretaList.id, name: "Reiseapotheke & Gesundheit", icon: "first-aid", color: "#ef4444", order: 3 },
  })
  const kcElec = await prisma.packingCategory.create({
    data: { packingListId: kretaList.id, name: "Elektronik & Gadgets", icon: "plug", color: "#8b5cf6", order: 4 },
  })
  const kcActivity = await prisma.packingCategory.create({
    data: { packingListId: kretaList.id, name: "Aktivität & Reiseart", icon: "compass", color: "#f59e0b", order: 5 },
  })
  const kcHome = await prisma.packingCategory.create({
    data: { packingListId: kretaList.id, name: "Vor Abreise / Wohnung", icon: "home", color: "#64748b", order: 6 },
  })

  await prisma.packingItem.createMany({
    data: [
      { packingListId: kretaList.id, categoryId: kcDocs.id, title: "Personalausweis / Reisepass", amount: 1, order: 0, isPacked: true, isShared: false, assigneeId: kpMax.id, luggageType: "ON_BODY" },
      { packingListId: kretaList.id, categoryId: kcDocs.id, title: "Krankenkassenkarte / Auslandsschutz", amount: 1, order: 1, isPacked: true, isShared: false, assigneeId: kpSarah.id, luggageType: "ON_BODY" },
      { packingListId: kretaList.id, categoryId: kcDocs.id, title: "Buchungsunterlagen (offline)", amount: 1, order: 2, isPacked: true, isShared: true, assigneeId: kpMax.id, luggageType: "HAND_LUGGAGE" },

      { packingListId: kretaList.id, categoryId: kcClothes.id, title: "Unterwäsche", amount: 17, unit: "Stück", order: 0, isPacked: true, isShared: false, assigneeId: kpMax.id, luggageType: "CHECKED_LUGGAGE" },
      { packingListId: kretaList.id, categoryId: kcClothes.id, title: "T-Shirts / Oberteile", amount: 17, unit: "Stück", order: 1, isPacked: false, isShared: false, assigneeId: kpMax.id, luggageType: "CHECKED_LUGGAGE" },
      { packingListId: kretaList.id, categoryId: kcClothes.id, title: "Badehose / Bikini", amount: 2, unit: "Stück", order: 2, isPacked: true, isShared: false, assigneeId: kpSarah.id, luggageType: "CHECKED_LUGGAGE" },
      { packingListId: kretaList.id, categoryId: kcClothes.id, title: "Leichte Sandalen / Flip-Flops", amount: 1, unit: "Paar", order: 3, isPacked: false, isShared: false, assigneeId: kpJonas.id, luggageType: "CHECKED_LUGGAGE" },

      { packingListId: kretaList.id, categoryId: kcHygiene.id, title: "Sonnencreme LSF 50 (200 ml)", amount: 1, unit: "Flasche", order: 0, isPacked: false, needsPurchase: true, isShared: true, assigneeId: kpSarah.id, luggageType: "HAND_LUGGAGE", notes: "Noch in der Drogerie besorgen" },
      { packingListId: kretaList.id, categoryId: kcHygiene.id, title: "Zahnbürste & Zahnpasta", amount: 1, unit: "Set", order: 1, isPacked: true, isShared: false, assigneeId: kpMax.id, luggageType: "CHECKED_LUGGAGE" },
      { packingListId: kretaList.id, categoryId: kcHygiene.id, title: "After-Sun-Lotion", amount: 1, unit: "Flasche", order: 2, isPacked: false, isShared: true, assigneeId: null, luggageType: "CHECKED_LUGGAGE" },

      { packingListId: kretaList.id, categoryId: kcHealth.id, title: "Reiseapotheke & Pflaster", amount: 1, unit: "Set", order: 0, isPacked: true, isShared: true, assigneeId: kpSarah.id, luggageType: "HAND_LUGGAGE" },
      { packingListId: kretaList.id, categoryId: kcHealth.id, title: "Mückenschutz-Spray", amount: 1, unit: "Flasche", order: 1, isPacked: false, isShared: true, assigneeId: kpJonas.id, luggageType: "CHECKED_LUGGAGE" },

      { packingListId: kretaList.id, categoryId: kcElec.id, title: "Powerbank 20.000 mAh", amount: 1, order: 0, isPacked: false, isShared: false, assigneeId: kpMax.id, luggageType: "CHECKED_LUGGAGE" },
      { packingListId: kretaList.id, categoryId: kcElec.id, title: "Reisestecker & Mehrfachsteckdose", amount: 1, order: 1, isPacked: false, isShared: true, assigneeId: null, luggageType: "HAND_LUGGAGE" },

      { packingListId: kretaList.id, categoryId: kcActivity.id, title: "Schnorchelmaske", amount: 1, order: 0, isPacked: false, needsPurchase: true, isShared: false, assigneeId: kpJonas.id, luggageType: "CHECKED_LUGGAGE" },
      { packingListId: kretaList.id, categoryId: kcActivity.id, title: "Strandmuschel / Sonnenschirm", amount: 1, order: 1, isPacked: false, isShared: true, assigneeId: null, luggageType: "CHECKED_LUGGAGE" },
      { packingListId: kretaList.id, categoryId: kcActivity.id, title: "Mikrofaser-Strandtuch", amount: 1, order: 2, isPacked: true, isShared: false, assigneeId: kpSarah.id, luggageType: "CHECKED_LUGGAGE" },

      { packingListId: kretaList.id, categoryId: kcHome.id, title: "Blumen gießen organisieren", amount: 1, order: 0, isPacked: false, isShared: true, assigneeId: kpMax.id, luggageType: null },
    ],
  })

  // Packing List 2: Osterurlaub Südtirol
  const suedtirolList = await prisma.tripPackingList.create({
    data: {
      tripId: tripSuedtirol.id,
      title: "Osterurlaub Südtirol",
      startDate: "2027-03-27",
      endDate: "2027-04-03",
      travelType: "Wanderurlaub",
      transport: "Auto",
    },
  })

  const spMax = await prisma.packingParticipant.create({
    data: { packingListId: suedtirolList.id, profileId: profileMax.id, name: "Max", color: profileMax.color },
  })
  const spSarah = await prisma.packingParticipant.create({
    data: { packingListId: suedtirolList.id, profileId: profileSarah.id, name: "Sarah", color: profileSarah.color },
  })

  const scGear = await prisma.packingCategory.create({
    data: { packingListId: suedtirolList.id, name: "Aktivität & Reiseart", icon: "compass", color: "#f59e0b", order: 0 },
  })
  const scClothes = await prisma.packingCategory.create({
    data: { packingListId: suedtirolList.id, name: "Kleidung & Schuhe", icon: "shirt", color: "#10b981", order: 1 },
  })

  await prisma.packingItem.createMany({
    data: [
      { packingListId: suedtirolList.id, categoryId: scGear.id, title: "Tagesrucksack 25L", amount: 1, order: 0, isPacked: true, isShared: false, assigneeId: spMax.id },
      { packingListId: suedtirolList.id, categoryId: scGear.id, title: "Wanderstöcke", amount: 1, unit: "Paar", order: 1, isPacked: true, isShared: false, assigneeId: spSarah.id },
      { packingListId: suedtirolList.id, categoryId: scGear.id, title: "Thermoskanne 1L", amount: 1, order: 2, isPacked: false, isShared: true, assigneeId: null },
      { packingListId: suedtirolList.id, categoryId: scGear.id, title: "Blasenpflaster (Compeed)", amount: 1, unit: "Packung", order: 3, isPacked: false, needsPurchase: true, isShared: true, assigneeId: spSarah.id },
      { packingListId: suedtirolList.id, categoryId: scGear.id, title: "Stirnlampe", amount: 1, order: 4, isPacked: false, isShared: false, assigneeId: spMax.id },
      { packingListId: suedtirolList.id, categoryId: scClothes.id, title: "Wanderschuhe (eingelaufen)", amount: 1, unit: "Paar", order: 0, isPacked: true, isShared: false, assigneeId: spMax.id },
      { packingListId: suedtirolList.id, categoryId: scClothes.id, title: "Regenjacke (Hardshell)", amount: 1, order: 1, isPacked: true, isShared: false, assigneeId: spSarah.id },
      { packingListId: suedtirolList.id, categoryId: scClothes.id, title: "Merino-Wandersocken", amount: 4, unit: "Paar", order: 2, isPacked: false, isShared: false, assigneeId: spMax.id },
      { packingListId: suedtirolList.id, categoryId: scClothes.id, title: "Funktionsshirts", amount: 4, unit: "Stück", order: 3, isPacked: false, isShared: false, assigneeId: spSarah.id },
      { packingListId: suedtirolList.id, categoryId: scClothes.id, title: "Mütze & dünne Handschuhe", amount: 1, unit: "Set", order: 4, isPacked: false, isShared: false, assigneeId: spMax.id },
    ],
  })

  // Packing List 3: Skiurlaub Zillertal
  const skiList = await prisma.tripPackingList.create({
    data: {
      tripId: tripSki.id,
      title: "Skiurlaub Zillertal",
      startDate: "2026-12-19",
      endDate: "2026-12-26",
      travelType: "Skiurlaub",
      transport: "Auto",
    },
  })

  const skpMax = await prisma.packingParticipant.create({
    data: { packingListId: skiList.id, profileId: profileMax.id, name: "Max", color: profileMax.color },
  })
  const skpJonas = await prisma.packingParticipant.create({
    data: { packingListId: skiList.id, profileId: profileJonas.id, name: "Jonas", color: profileJonas.color },
  })

  const skcGear = await prisma.packingCategory.create({
    data: { packingListId: skiList.id, name: "Aktivität & Reiseart", icon: "compass", color: "#f59e0b", order: 0 },
  })
  const skcClothes = await prisma.packingCategory.create({
    data: { packingListId: skiList.id, name: "Kleidung & Schuhe", icon: "shirt", color: "#10b981", order: 1 },
  })

  await prisma.packingItem.createMany({
    data: [
      { packingListId: skiList.id, categoryId: skcGear.id, title: "Skihelm & Skibrille", amount: 1, unit: "Set", order: 0, isPacked: true, isShared: false, assigneeId: skpMax.id },
      { packingListId: skiList.id, categoryId: skcGear.id, title: "Rückenprotektor", amount: 1, order: 1, isPacked: true, isShared: false, assigneeId: skpJonas.id },
      { packingListId: skiList.id, categoryId: skcGear.id, title: "Skischuhe & Ski", amount: 1, unit: "Set", order: 2, isPacked: true, isShared: false, assigneeId: skpMax.id },
      { packingListId: skiList.id, categoryId: skcGear.id, title: "Schneeketten fürs Auto", amount: 1, unit: "Set", order: 3, isPacked: true, isShared: true, assigneeId: skpMax.id },
      { packingListId: skiList.id, categoryId: skcGear.id, title: "Skipass-Guthaben prüfen", amount: 1, order: 4, isPacked: true, isShared: true, assigneeId: skpJonas.id },
      { packingListId: skiList.id, categoryId: skcClothes.id, title: "Skijacke & Skihose", amount: 1, unit: "Set", order: 0, isPacked: true, isShared: false, assigneeId: skpMax.id },
      { packingListId: skiList.id, categoryId: skcClothes.id, title: "Skiunterwäsche (Merino)", amount: 3, unit: "Sets", order: 1, isPacked: true, isShared: false, assigneeId: skpJonas.id },
      { packingListId: skiList.id, categoryId: skcClothes.id, title: "Skisocken", amount: 4, unit: "Paar", order: 2, isPacked: true, isShared: false, assigneeId: skpMax.id },
      { packingListId: skiList.id, categoryId: skcClothes.id, title: "Gefütterte Skihandschuhe", amount: 1, unit: "Paar", order: 3, isPacked: false, isShared: false, assigneeId: skpJonas.id },
      { packingListId: skiList.id, categoryId: skcClothes.id, title: "Hüttenschuhe / Pantoffeln", amount: 1, unit: "Paar", order: 4, isPacked: false, isShared: false, assigneeId: skpMax.id },
    ],
  })

  console.log("✓ 3 Packlisten angelegt (Kreta, Südtirol, Zillertal)")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
