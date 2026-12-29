"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Backpack,
  Check,
  ChevronDown,
  Copy,
  Hand,
  Luggage,
  Search,
  Shirt,
  ShoppingBag,
  Users,
  X,
} from "lucide-react"
import Kbd from "@/components/ui/Kbd"
import EmptyState from "@/components/ui/EmptyState"
import { useStore } from "@/store/useStore"
import { buildUniqueProfileSlugs } from "@/lib/apiSummary"

interface TocItem {
  id: string
  label: string
  keywords: string
}

interface ProfileField {
  label: string
  detail: string
  keywords: string
}

interface CalendarStatusItem {
  label: string
  tileLabel: string
  tileClass: string
  shortcut?: string[]
  note?: string
  keywords: string
}

interface TripVisualItem {
  label: string
  tileLabel: string
  tileClass: string
  showSchoolBar?: boolean
  detail: string
  keywords: string
}

interface FaqItem {
  id: string
  question: string
  answer: string
  keywords: string
}

const TOC_ITEMS: TocItem[] = [
  {
    id: "einrichtung",
    label: "Einrichtung",
    keywords:
      "erste schritte einrichtung start standardprofil synchronisieren feiertage schulferien kopfzeile jahreswechsler profilauswahl design modus hell dunkel archiv ferien-api feiertage-api",
  },
  {
    id: "profile",
    label: "Profile & Optionen",
    keywords:
      "profil profile optionen einstellungen name farbe hex bundesland startjahr jahresurlaub start-resturlaub zusatzurlaub verfallsdatum stichtag 31.03 arbeitstage teilzeit packlisten-puffer wäsche oberteile alleferien virtuell",
  },
  {
    id: "kalender",
    label: "Kalender & Kürzel",
    keywords:
      "jahreskalender kalender tastaturkürzel shortcut hotkey u k ü s a m b d x shift halber tag löschen urlaub krankheit überstunden sonderurlaub auszeit sabbatical mobiles arbeiten bildungsurlaub dienstreise blockiert feiertag schulferien wochenende seitenleiste legende statistik tooltip multi-profil",
  },
  {
    id: "reisen",
    label: "Reisen & Workation",
    keywords:
      "reisen buchungsstatus idee in planung gebucht abgeschlossen randtage feierabend abreise nach feierabend vor arbeitsbeginn zurück halber tag vormittag nachmittag am pm workation mobiles arbeiten überstunden ics export apple google outlook heatmap startseite home",
  },
  {
    id: "module",
    label: "Module & Alltag",
    keywords:
      "module budget reisekosten splits aufteilung ausgleich schuldenausgleich whatsapp csv excel numbers sync packlisten vorlagen basis strand wandern städtetrip camping ski wellness roadtrip workation smart-quantity gruppen unzugewiesen gäste einkaufsliste noch besorgen flug warnung rückreise reset druckansicht statistiken burndown feiertags-effizienz brückentage archiv rucksack koffer handgepäck am körper symbole legende icons",
  },
  {
    id: "sonderfaelle",
    label: "Häufige Fragen",
    keywords:
      "faq fragen sonderfälle tipps krank im urlaub krankheit bricht urlaub teilzeit 4-tage-woche jahreswechsel resturlaub übertrag snapshot profil wechseln alleferien klick idee abzug budget sync ausgleich",
  },
  {
    id: "system",
    label: "Technik & API",
    keywords:
      "technik system passwortschutz auth_enabled app_password docker env api api_key bearer x-api-key home assistant smart mirror widget dashboard homepage rest summary json cors zeitzone tz include trips vacations stats sick costs packing slug by_profile next_vacation_day next_trip current_trip is_on_vacation leave_remaining carryover carryover_at_risk carryover_expired holiday_efficiency purchase_items next_packing_list my_percent work_days_net bridge_days_used countdown urlaubstag reisen",
  },
]

interface ApiFieldRow {
  fields: string
  scope: string
  description: string
  keywords: string
}

const API_FIELD_ROWS: ApiFieldRow[] = [
  {
    fields: "is_on_vacation, current_trip_title, current_trip_days_remaining",
    scope: "Standard",
    description: "Zeigt, ob heute Urlaub ist, und zählt die Resttage einer laufenden Reise.",
    keywords: "status aktiv heute laufend reise urlaub",
  },
  {
    fields: "next_vacation_day_date, next_vacation_day_days_until, next_vacation_day_source, next_vacation_day_is_half",
    scope: "Standard",
    description: "Countdown bis zum nächsten echten Urlaubstag (einzelne U/2-Einträge und Reisen kombiniert, ohne Feierabend-Randtage).",
    keywords: "nächster urlaubstag countdown eintrag halber tag",
  },
  {
    fields: "next_trip_title, next_trip_start, next_trip_end, next_trip_days_until, next_trip_duration_days, next_trip_location",
    scope: "Standard",
    description: "Countdown und Eckdaten bis zur nächsten angelegten Reise (nur Trip-Einträge).",
    keywords: "nächste reise countdown ort status dauer",
  },
  {
    fields: "leave_total, leave_effective_total, leave_taken, leave_planned_future, leave_remaining",
    scope: "Standard",
    description: "Urlaubskonto getrennt nach bisher genommen, zukünftig verplant und noch frei verfügbar.",
    keywords: "resturlaub anspruch genommen geplant verfügbar",
  },
  {
    fields: "carryover_total, carryover_at_risk, carryover_expired, carryover_expiry_date, carryover_warning_active",
    scope: "Standard",
    description: "Resturlaub-Übertrag mit sauberer Trennung zwischen noch rettbar (vor Stichtag) und bereits verfallen.",
    keywords: "verfall übertrag stichtag warnung reminder",
  },
  {
    fields: "next_holiday_name, next_holiday_date, next_holiday_days_until, holiday_efficiency_extra_days, holiday_efficiency_multiplier",
    scope: "Standard",
    description: "Nächster gesetzlicher Feiertag (pro Profil im eigenen Bundesland) und Brückentag-Effizienz.",
    keywords: "feiertag effizienz hebel brückentage",
  },
  {
    fields: "upcoming_trips[]",
    scope: "?include=trips",
    description: "Liste kommender Reisen (über ?limit=1..20 begrenzbar, ohne private Notizen).",
    keywords: "reiseliste kommende reisen limit",
  },
  {
    fields: "next_trip_packing, next_packing_list (percent, remaining_items, needs_purchase, purchase_items, my_*)",
    scope: "?include=packing",
    description: "Packlisten-Fortschritt inklusive eigenständiger Listen ohne Reise, Einkaufsliste (max. 20 Titel) und persönlicher Werte unter by_profile.",
    keywords: "packliste einkaufsliste offen gepackt besorgen persönlich",
  },
  {
    fields: "next_school_vacation",
    scope: "?include=vacations",
    description: "Nächste Schulferien mit Start, Ende, Countdown und Bundesland.",
    keywords: "schulferien ferien bundesland",
  },
  {
    fields: "work_days_possible, work_days_net, absence_ratio_percent, bridge_days_used, mobile_days",
    scope: "?include=stats",
    description: "Jahreswerte für Arbeitstage, Abwesenheitsquote, genutzte Brückentage und mobiles Arbeiten (pro Profil).",
    keywords: "arbeitstage abwesenheit brückentage mobiles arbeiten statistik",
  },
  {
    fields: "sick_days",
    scope: "?include=sick",
    description: "Krankheitstage im Zieljahr (Summe und pro Profil; aus Datenschutzgründen nur auf Anfrage).",
    keywords: "krankheit kranktage",
  },
  {
    fields: "next_trip_budget, next_trip_cost",
    scope: "?include=costs",
    description: "Geplantes Budget und Kosten der nächsten Reise (und innerhalb von upcoming_trips[]).",
    keywords: "kosten budget geld",
  },
]

const SETUP_STEPS = [
  {
    title: "Standardprofil prüfen oder eigene Profile anlegen",
    body: "Beim ersten Start legt die App automatisch ein Standardprofil an. Unter Einstellungen (Zahnrad oben rechts) passt du Name, Farbe, Bundesland und Urlaubstage an oder fügst weitere Personen hinzu.",
  },
  {
    title: "Startjahr und Start-Resturlaub sauber festlegen",
    body: "Das Startjahr bestimmt, ab wann das Profil im Kalender und in Auswertungen aktiv ist. Den Start-Resturlaub trägst du nur für dieses erste Jahr ein; alle Folgejahre berechnet die App automatisch aus dem Vorjahr.",
  },
  {
    title: "Feiertage und Schulferien synchronisieren",
    body: "Klicke in den Einstellungen auf „Jetzt synchronisieren“. Die offiziellen Daten für alle verwendeten Bundesländer (feiertage-api.de und ferien-api.de) werden lokal in der Datenbank zwischengespeichert.",
  },
  {
    title: "Reihenfolge in der Profilauswahl beachten",
    body: "Oben in der Navigationsleiste lassen sich ein oder mehrere Profile gleichzeitig aktivieren. Das erste aktive Profil bestimmt, welches Bundesland für Feiertage und Schulferien im Kalender geladen wird und welches Urlaubskonto die Kalender-Seitenleiste anzeigt.",
  },
]

const HEADER_CONTROLS = [
  {
    name: "Jahreswechsler (2022 bis aktuelles Jahr + 4)",
    description:
      "Wechselt Kalender, Home, Statistiken und Resturlaubs-Berechnung global auf das gewählte Jahr.",
  },
  {
    name: "Profilauswahl",
    description:
      "Schaltet einzelne oder alle Profile für Vergleichsansichten ein und aus, inklusive dem Spezialprofil AlleFerien.",
  },
  {
    name: "Design-Modus (Hell / Dunkel)",
    description:
      "Schaltet über das Sonnen- oder Mond-Icon oben rechts oder im mobilen Menü zwischen Light und Dark Mode um.",
  },
  {
    name: "Reise-Archiv (Buch-Herz-Icon)",
    description:
      "Öffnet direkt alle vergangenen Reisen mit Volltextsuche und Filtern nach Jahr, Profil und Reisetyp.",
  },
]

const PROFILE_FIELDS: ProfileField[] = [
  {
    label: "Name & Profilfarbe",
    detail:
      "Initialen erscheinen als runder Avatar. Die gewählte Farbe bildet den Rahmen rund um deine Einträge im Jahreskalender (12 vordefinierte Farben oder ein eigener Hex-Code).",
    keywords: "name farbe avatar hex initialen rahmen",
  },
  {
    label: "Bundesland (Feiertagsbasis)",
    detail:
      "Auswahl aus allen 16 deutschen Bundesländern. Gesetzliche Feiertage kosten automatisch 0 Urlaubstage und schalten die passenden Schulferien frei.",
    keywords: "bundesland feiertage schulferien nw nrw bayern",
  },
  {
    label: "Startjahr",
    detail:
      "Erstes aktives Planungsjahr (ab 2022). In Jahren vor dem Startjahr bleibt das Profil im Kalender gesperrt und erscheint nicht in der Statistik.",
    keywords: "startjahr 2022 gesperrt",
  },
  {
    label: "Jahresurlaub",
    detail:
      "Regulärer jährlicher Anspruch in Tagen. Halbe Tage wie 28.5 sind ebenfalls möglich.",
    keywords: "jahresurlaub anspruch tage halbe",
  },
  {
    label: "Start-Resturlaub",
    detail:
      "Aus dem Vorjahr mitgenommener Resturlaub ausschließlich für das Startjahr. Ab dem Folgejahr übernimmt die App unverbrauchte Tage automatisch.",
    keywords: "start-resturlaub übertrag vorjahr",
  },
  {
    label: "Zusatzurlaub",
    detail:
      "Dauerhafte zusätzliche Urlaubstage pro Jahr (etwa tarifliche Zusatztage oder Schwerbehinderung), die automatisch zum Jahresanspruch addiert werden.",
    keywords: "zusatzurlaub tarif schwerbehinderung",
  },
  {
    label: "Verfallsdatum Resturlaub (TT.MM)",
    detail:
      "Standardmäßig 31.03. Die Kalender-Seitenleiste warnt, solange vor diesem Stichtag noch Resturlaub offen ist. Nicht genommener Alt-Resturlaub wird beim nächsten Jahreswechsel automatisch abgezogen.",
    keywords: "verfallsdatum stichtag 31.03 verfall warnung",
  },
  {
    label: "Reguläre Arbeitstage (Mo bis So)",
    detail:
      "Individuell pro Wochentag wählbar (ideal für Teilzeit, 4-Tage-Woche oder Samstagsarbeit). Arbeitsfreie Tage erscheinen im Kalender schraffiert und kosten 0 Urlaubstage.",
    keywords: "arbeitstage teilzeit 4-tage-woche wochenende samstag sonntag",
  },
  {
    label: "Packlisten-Puffer (0 bis 14 Stück)",
    detail:
      "Getrennt für Wäsche-Puffer (Unterwäsche und Socken) und Oberteile-Puffer (T-Shirts und Oberteile), Standard jeweils +2. Beide Werte fließen direkt in die automatische Mengenberechnung von Packlisten ein.",
    keywords: "packlisten puffer wäsche oberteile socken t-shirt",
  },
]

const CALENDAR_STATUSES: CalendarStatusItem[] = [
  {
    label: "Urlaub (Voll)",
    tileLabel: "U",
    tileClass: "status-u",
    shortcut: ["U"],
    keywords: "urlaub voll u",
  },
  {
    label: "Urlaub (Halb)",
    tileLabel: "U/2",
    tileClass: "status-u-2",
    shortcut: ["Shift", "U"],
    keywords: "urlaub halb u/2 shift",
  },
  {
    label: "Krankheit (Voll)",
    tileLabel: "K",
    tileClass: "status-k",
    shortcut: ["K"],
    keywords: "krank krankheit voll k",
  },
  {
    label: "Krankheit (Halb)",
    tileLabel: "K/2",
    tileClass: "status-k-2",
    shortcut: ["Shift", "K"],
    keywords: "krank krankheit halb k/2 shift",
  },
  {
    label: "Überstunden (Voll)",
    tileLabel: "Ü",
    tileClass: "status-ue",
    shortcut: ["Ü"],
    keywords: "überstunden voll ü",
  },
  {
    label: "Überstunden (Halb)",
    tileLabel: "Ü/2",
    tileClass: "status-ue-2",
    shortcut: ["Shift", "Ü"],
    keywords: "überstunden halb ü/2 shift",
  },
  {
    label: "Sonderurlaub (Voll)",
    tileLabel: "S",
    tileClass: "status-s",
    shortcut: ["S"],
    keywords: "sonderurlaub voll s",
  },
  {
    label: "Sonderurlaub (Halb)",
    tileLabel: "S/2",
    tileClass: "status-s-2",
    shortcut: ["Shift", "S"],
    keywords: "sonderurlaub halb s/2 shift",
  },
  {
    label: "Auszeit / Sabbatical",
    tileLabel: "A",
    tileClass: "status-a",
    shortcut: ["A"],
    keywords: "auszeit sabbatical a",
  },
  {
    label: "Mobiles Arbeiten (Voll)",
    tileLabel: "M",
    tileClass: "status-m",
    shortcut: ["M"],
    keywords: "mobiles arbeiten homeoffice voll m",
  },
  {
    label: "Mobiles Arbeiten (Halb)",
    tileLabel: "M/2",
    tileClass: "status-m-2",
    shortcut: ["Shift", "M"],
    keywords: "mobiles arbeiten halb m/2 shift",
  },
  {
    label: "Bildungsurlaub",
    tileLabel: "B",
    tileClass: "status-b",
    shortcut: ["B"],
    keywords: "bildungsurlaub b",
  },
  {
    label: "Dienstreise",
    tileLabel: "D",
    tileClass: "status-d",
    shortcut: ["D"],
    keywords: "dienstreise d",
  },
  {
    label: "Blockiert",
    tileLabel: "X",
    tileClass: "status-x",
    shortcut: ["X"],
    keywords: "blockiert x",
  },
]

const TRIP_VISUAL_EXAMPLES: TripVisualItem[] = [
  {
    label: "Gebuchte Reise",
    tileLabel: "U",
    tileClass: "status-u",
    detail: "Volle Deckkraft, zählt im Urlaubskonto.",
    keywords: "gebucht reise voll",
  },
  {
    label: "In Planung",
    tileLabel: "U",
    tileClass: "trip-planning",
    detail: "Warmes Orange, zählt bereits im Urlaubskonto.",
    keywords: "in planung orange",
  },
  {
    label: "Reise-Idee",
    tileLabel: "U?",
    tileClass: "trip-idea",
    detail: "Klares Gelb mit Fragezeichen, zieht 0 Urlaubstage ab.",
    keywords: "idee gelb u?",
  },
  {
    label: "Feierabend-Randtag",
    tileLabel: "",
    tileClass: "trip-feierabend border border-emerald-600/50 dark:border-emerald-400/50",
    detail: "An- oder Abreise außerhalb der Arbeitszeit, 0 Urlaubstage.",
    keywords: "feierabend randtag anreise abreise",
  },
  {
    label: "Gesetzlicher Feiertag",
    tileLabel: "",
    tileClass: "cell-feiertag border border-stone-200 dark:border-white/10",
    detail: "Roter Oberrand, kostet 0 Urlaubstage.",
    keywords: "feiertag rot",
  },
  {
    label: "Schulferien",
    tileLabel: "",
    tileClass: "bg-stone-100 dark:bg-[#161f28]/70 border border-stone-200 dark:border-white/10",
    showSchoolBar: true,
    detail: "Orange Bodenlinie, Name steht im Tooltip.",
    keywords: "schulferien orange linie",
  },
  {
    label: "Wochenende / frei",
    tileLabel: "",
    tileClass: "cell-weekend border border-stone-200 dark:border-white/10",
    detail: "Schraffiert laut deinen regulären Arbeitstagen.",
    keywords: "wochenende frei schraffiert teilzeit",
  },
]

const TRIP_STATUS_BADGES = [
  {
    label: "Idee",
    badgeClass:
      "text-[#854d0e] bg-[#fefce8] border-[#854d0e]/25 dark:text-[#facc15] dark:bg-[#facc15]/15 dark:border-[#facc15]/30",
    description:
      "Unverbindlich im Kalender mit U? vorgemerkt. Zieht 0 Urlaubstage vom Konto ab.",
  },
  {
    label: "In Planung",
    badgeClass:
      "text-[#c2410c] bg-[#fff7ed] border-[#c2410c]/25 dark:text-[#ff9f43] dark:bg-[#ff9f43]/12 dark:border-[#ff9f43]/30",
    description: "Orange im Kalender markiert. Zählt bereits im Urlaubskonto.",
  },
  {
    label: "Gebucht",
    badgeClass:
      "text-[#15803d] bg-[#f0fdf4] border-[#15803d]/25 dark:text-[#23d160] dark:bg-[#23d160]/12 dark:border-[#23d160]/30",
    description: "Voll grün markiert. Zählt im Urlaubskonto und in Statistiken.",
  },
  {
    label: "Abgeschlossen",
    badgeClass:
      "text-[#0077ad] bg-[#f0f9ff] border-[#0077ad]/25 dark:text-[#38bdf8] dark:bg-[#38bdf8]/12 dark:border-[#38bdf8]/30",
    description:
      "Für beendete Reisen. Bleibt im Archiv und in allen Jahresvergleichen erhalten.",
  },
]

const APP_MODULES = [
  {
    title: "Budget & Reisekosten",
    href: "/budget",
    linkLabel: "Zum Budget",
    description:
      "Reisebudgets mit oder ohne Reiseverknüpfung verwalten. Ausgaben lassen sich gleichmäßig oder individuell aufteilen. Die Spezialkategorie „Ausgleich“ gleicht Salden ab, ohne die Reisekosten zu verfälschen. Dazu kommen der automatische Schuldenausgleich („Wer schuldet wem wie viel?“ mit WhatsApp-Text), CSV-Export für Excel und Numbers sowie ein manueller Sync in die verknüpfte Reise.",
    keywords: "budget reisekosten ausgaben splits ausgleich schuldenausgleich whatsapp csv sync",
  },
  {
    title: "Modulare Packlisten",
    href: "/packing",
    linkLabel: "Zu den Packlisten",
    description:
      "9 editierbare Standard-Module (Basis, Strand & Baden, Wandern & Outdoor, Städtetrip, Camping & Vanlife, Ski & Wintersport, Wellness, Auto & Roadtrip, Workation) sowie eigene Vorlagen lassen sich per Mehrfachauswahl kombinieren. Die Mengenberechnung nutzt deine effektiven Reisetage und Profil-Puffer. Enthalten sind Gruppen-Zuweisung (Übernehmen / Unzugewiesen), Gäste, Einkaufsliste (Noch besorgen), Flug-Warnungen, Rückreise-Reset, WhatsApp-Export und Druckansicht.",
    keywords: "packlisten module vorlagen smart-quantity puffer gruppen gäste einkaufsliste flug druckansicht whatsapp rucksack koffer handgepäck am körper symbole legende icons",
  },
  {
    title: "Statistiken",
    href: "/statistics",
    linkLabel: "Zu den Statistiken",
    description:
      "Urlaubs-Burndown, Feiertags-Effizienz-Multiplikator (Brutto-Freizeit zu Netto-Urlaubstagen), genutzte Brückentage, Urlaubsgewohnheiten, Krankheits-Radar nach Wochentag, Budget vs. Realität, Transportmittel und mehrjährige Verteilungen.",
    keywords: "statistiken burndown feiertags-effizienz brückentage radar transportmittel",
  },
  {
    title: "Reise-Archiv",
    href: "/archive",
    linkLabel: "Zum Archiv",
    description:
      "Automatische Sammlung aller Reisen, deren Enddatum in der Vergangenheit liegt. Volltextsuche (inklusive Notizen) sowie Filter nach Jahr, Profil und Reisetyp. Jederzeit erreichbar über das Buch-Herz-Symbol oben rechts.",
    keywords: "archiv vergangene reisen suche filter notizen",
  },
]

const PACKING_SYMBOLS = [
  {
    label: "Handgepäck",
    icon: Backpack,
    chipClass: "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300",
    detail: "Gegenstand fürs Handgepäck (Rucksack oder Kabinentasche).",
    keywords: "handgepäck rucksack kabine tasche",
  },
  {
    label: "Koffer / Aufgabegepäck",
    icon: Luggage,
    chipClass: "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300",
    detail: "Gegenstand für den Koffer bzw. das Aufgabegepäck.",
    keywords: "koffer aufgabegepäck gepäck",
  },
  {
    label: "Am Körper",
    icon: Shirt,
    chipClass: "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300",
    detail: "Kleidung oder Dinge, die du direkt am Körper trägst.",
    keywords: "am körper kleidung anziehen",
  },
  {
    label: "Gemeinschaft",
    icon: Users,
    chipClass: "bg-brand-500/10 text-brand-700 dark:text-brand-300",
    detail: "Gegenstand für die gesamte Gruppe (wird einmal pro Reise mitgenommen).",
    keywords: "gemeinschaft gruppe gemeinsam",
  },
  {
    label: "Übernehmen / Unzugewiesen",
    icon: Hand,
    chipClass:
      "bg-[#eab308]/15 dark:bg-[#facc15]/15 border border-[#eab308]/40 dark:border-[#facc15]/30 text-[#854d0e] dark:text-[#fde047]",
    detail: "Gemeinschafts-Gegenstand noch ohne Zuständigkeit. Antippen zum Übernehmen oder Zuweisen.",
    keywords: "übernehmen unzugewiesen hand zuweisen",
  },
  {
    label: "Noch besorgen",
    icon: ShoppingBag,
    chipClass:
      "bg-[#ea580c]/15 dark:bg-[#ff9f43]/20 border border-[#ea580c]/40 dark:border-[#ff9f43]/40 text-[#c2410c] dark:text-[#ff9f43]",
    detail: "Markiert Gegenstände für die Einkaufsliste vor der Abreise.",
    keywords: "besorgen einkaufsliste kaufen tasche",
  },
]

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-krank-urlaub",
    question: "Was passiert, wenn ich während eines gebuchten Urlaubs krank werde?",
    answer:
      "Krankheit bricht Urlaub: Halte im Kalender K (ganzer Tag) oder Shift+K (halber Tag) gedrückt und klicke auf die betroffenen Reisetage. Die App gibt die Urlaubstage automatisch wieder frei. Wenn du die Reise später bearbeitest und neu speicherst, bleiben bestehende Krankheitstage geschützt.",
    keywords: "krank urlaub krankheit bricht k shift+k überschreiben",
  },
  {
    id: "faq-teilzeit",
    question: "Wie stelle ich Teilzeit oder eine 4-Tage-Woche korrekt ein?",
    answer:
      "Öffne dein Profil in den Einstellungen und deaktiviere unter „Reguläre Arbeitstage der Woche“ die arbeitsfreien Tage (zum Beispiel Freitag). Diese Tage werden im Kalender schraffiert dargestellt und kosten bei Urlaubseinträgen und Reisen automatisch 0 Urlaubstage.",
    keywords: "teilzeit 4-tage-woche arbeitstage freitag schraffiert",
  },
  {
    id: "faq-resturlaub",
    question: "Wie funktioniert der automatische Resturlaubs-Übertrag beim Jahreswechsel?",
    answer:
      "Im eingestellten Startjahr zählt der manuell eingetragene Start-Resturlaub. In jedem Folgejahr berechnet die App den Übertrag automatisch aus dem Vorjahr. Urlaubstage, die bis zum Verfallsdatum (Standard 31.03) nicht genommen wurden, werden automatisch abgezogen. Für abgeschlossene Jahre legt die App automatisch Snapshots an.",
    keywords: "resturlaub übertrag jahreswechsel verfallsdatum 31.03 snapshot startjahr",
  },
  {
    id: "faq-profil-reihenfolge",
    question: "Warum ändern sich Feiertage oder die Kalender-Statistik beim Umschalten von Profilen?",
    answer:
      "Wenn mehrere Profile gleichzeitig aktiv sind, steuert immer das erste aktive Profil in der Auswahl das Bundesland für Feiertage und Schulferien sowie das Urlaubskonto in der Kalender-Seitenleiste. Aktiviere bei unterschiedlichen Bundesländern kurz nur das gewünschte Profil, um dessen Feiertage zu prüfen.",
    keywords: "feiertage statistik umschalten profil reihenfolge erstes bundesland",
  },
  {
    id: "faq-alle-ferien",
    question: "Warum kann ich im Profil „AlleFerien“ keine Tage anklicken?",
    answer:
      "AlleFerien ist ein virtuelles, schreibgeschütztes Overlay-Profil für die Schulferien aller 16 deutschen Bundesländer. Es dient ausschließlich der Übersicht und wird niemals in die Datenbank gespeichert; Klicks zum Eintragen werden ignoriert.",
    keywords: "alleferien virtuell schreibgeschützt klicken schulferien",
  },
  {
    id: "faq-idee",
    question: "Warum zieht eine Reise mit Status „Idee“ keine Urlaubstage ab?",
    answer:
      "Der Status „Idee“ ist zum unverbindlichen Vormerken gedacht. Die Tage erscheinen hellgelb mit „U?“ im Kalender, verändern dein Urlaubskonto aber nicht. Sobald du die Reise auf „In Planung“, „Gebucht“ oder „Abgeschlossen“ umstellst, werden die effektiven Arbeitstage abgezogen.",
    keywords: "idee u? abzug urlaubskonto status",
  },
  {
    id: "faq-budget-sync",
    question: "Wie gelangen Ausgaben aus dem Budget-Modul in die Reise und die Statistiken?",
    answer:
      "Ausgaben aus einem verknüpften Reisebudget fließen nicht automatisch zurück, damit du Zwischenstände ruhig bearbeiten kannst. Nutze in der Budget-Detailansicht den Button zum Synchronisieren, um das geplante Budget und die tatsächlichen Kosten (ohne die Kategorie „Ausgleich“) in die verknüpfte Reise und alle Statistiken zu übernehmen.",
    keywords: "budget sync ausgaben kosten statistiken ausgleich manuell",
  },
]

function normalizeQuery(value: string): string {
  return value.trim().toLowerCase()
}

function matchesQuery(query: string, ...fields: string[]): boolean {
  if (!query) return true
  const haystack = fields.join(" ").toLowerCase()
  return query.split(/\s+/).every((term) => haystack.includes(term))
}

function SectionHeading({ id, title }: { id: string; title: string }) {
  return (
    <h2
      id={id}
      className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-white/10 pb-3"
    >
      {title}
    </h2>
  )
}

function SectionLink({ href, label }: { href: string; label: string }) {
  return (
    <div className="pt-1">
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline min-h-[44px] sm:min-h-0 py-1"
      >
        <span>{label}</span>
        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  )
}

export default function HelpClient() {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null)
  const profiles = useStore((state) => state.profiles)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [activeId, setActiveId] = React.useState<string>(TOC_ITEMS[0].id)
  const [openFaqIds, setOpenFaqIds] = React.useState<Record<string, boolean>>({})
  const [isSystemOpen, setIsSystemOpen] = React.useState<boolean | null>(null)
  const [copiedSnippet, setCopiedSnippet] = React.useState<"homepage" | "ha" | null>(null)
  const copyTimerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const profileSlugs = React.useMemo(() => {
    const realProfiles = profiles.filter((p) => p.id !== "ALLE_FERIEN")
    const slugMap = buildUniqueProfileSlugs(realProfiles)
    return realProfiles.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      slug: slugMap.get(p.id) ?? "profile",
    }))
  }, [profiles])

  const exampleSlug = profileSlugs[0]?.slug ?? "max_mustermann"

  const homepageSnippet = React.useMemo(
    () => `widget:
  type: customapi
  url: http://<SERVER-IP>:8666/api/v1/summary?include=packing
  headers:
    Authorization: "Bearer <DEIN-API-KEY>"
  mappings:
    - field: next_vacation_day_days_until
      label: Nächster Urlaubstag
      suffix: " Tage"
    - field: next_trip_days_until
      label: Nächste Reise
      suffix: " Tage"
    - field: by_profile.${exampleSlug}.leave_remaining
      label: Resturlaub
    - field: next_packing_list.percent
      label: Packliste
      suffix: "%"`,
    [exampleSlug]
  )

  const homeAssistantSnippet = React.useMemo(
    () => `rest:
  - resource: "http://<SERVER-IP>:8666/api/v1/summary?include=packing"
    scan_interval: 1800
    headers:
      Authorization: "Bearer <DEIN-API-KEY>"
    sensor:
      - name: "Nächster Urlaubstag"
        value_template: "{{ value_json.next_vacation_day_days_until }}"
        unit_of_measurement: "Tage"
        json_attributes:
          - next_vacation_day_date
          - next_vacation_day_source
      - name: "Nächste Reise"
        value_template: "{{ value_json.next_trip_days_until }}"
        unit_of_measurement: "Tage"
        json_attributes:
          - next_trip_title
          - next_trip_start
          - next_trip_end
      - name: "Resturlaub"
        value_template: "{{ value_json.by_profile.${exampleSlug}.leave_remaining }}"
        unit_of_measurement: "Tage"
      - name: "Packliste"
        value_template: "{{ value_json.next_packing_list.percent if value_json.next_packing_list else 0 }}"
        unit_of_measurement: "%"
        json_attributes_path: "$.next_packing_list"
        json_attributes:
          - title
          - remaining_items
          - purchase_items`,
    [exampleSlug]
  )

  const handleCopySnippet = async (kind: "homepage" | "ha", text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedSnippet(kind)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedSnippet(null), 2000)
    } catch {
      setCopiedSnippet(null)
    }
  }

  const query = normalizeQuery(searchQuery)

  const filteredFaqs = React.useMemo(() => {
    if (!query) return FAQ_ITEMS
    return FAQ_ITEMS.filter((item) => matchesQuery(query, item.question, item.answer, item.keywords))
  }, [query])

  const visibleTocItems = React.useMemo(() => {
    if (!query) return TOC_ITEMS
    return TOC_ITEMS.filter((item) => {
      if (item.id === "sonderfaelle") {
        return filteredFaqs.length > 0 || matchesQuery(query, item.label, item.keywords)
      }
      if (item.id === "profile") {
        return (
          matchesQuery(query, item.label, item.keywords) ||
          PROFILE_FIELDS.some((f) => matchesQuery(query, f.label, f.detail, f.keywords))
        )
      }
      if (item.id === "kalender") {
        return (
          matchesQuery(query, item.label, item.keywords) ||
          CALENDAR_STATUSES.some((s) => matchesQuery(query, s.label, s.tileLabel, s.keywords)) ||
          TRIP_VISUAL_EXAMPLES.some((v) => matchesQuery(query, v.label, v.detail, v.keywords))
        )
      }
      if (item.id === "module") {
        return (
          matchesQuery(query, item.label, item.keywords) ||
          APP_MODULES.some((m) => matchesQuery(query, m.title, m.description, m.keywords)) ||
          PACKING_SYMBOLS.some((s) => matchesQuery(query, s.label, s.detail, s.keywords))
        )
      }
      if (item.id === "system") {
        return (
          matchesQuery(query, item.label, item.keywords) ||
          API_FIELD_ROWS.some((row) =>
            matchesQuery(query, row.fields, row.scope, row.description, row.keywords)
          )
        )
      }
      return matchesQuery(query, item.label, item.keywords)
    })
  }, [query, filteredFaqs.length])

  const visibleIds = React.useMemo(
    () => new Set(visibleTocItems.map((i) => i.id)),
    [visibleTocItems]
  )

  const isSectionVisible = (id: string) => visibleIds.has(id)

  const effectiveActiveId =
    visibleTocItems.length > 0 && !visibleIds.has(activeId)
      ? visibleTocItems[0].id
      : activeId

  const effectiveSystemOpen = isSystemOpen ?? Boolean(query && visibleIds.has("system"))

  // Track visible section in the inner scroll container
  React.useEffect(() => {
    const root = scrollContainerRef.current
    if (!root || visibleTocItems.length === 0) return

    const sections = visibleTocItems
      .map((item) => root.querySelector<HTMLElement>(`#${item.id}`))
      .filter((el): el is HTMLElement => el !== null)

    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        root,
        rootMargin: "-10% 0px -65% 0px",
        threshold: 0,
      }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [visibleTocItems])

  const handleJumpToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    const target = document.getElementById(id)
    if (!target) return
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setActiveId(id)
    target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" })
    target.focus({ preventScroll: true })
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${id}`)
    }
  }

  const displayedFaqs = filteredFaqs.length > 0 ? filteredFaqs : FAQ_ITEMS
  const allFaqsExpanded =
    displayedFaqs.length > 0 && displayedFaqs.every((item) => Boolean(openFaqIds[item.id]))

  const handleToggleAllFaqs = () => {
    const nextOpen = !allFaqsExpanded
    setOpenFaqIds((prev) => {
      const updated = { ...prev }
      for (const item of displayedFaqs) {
        updated[item.id] = nextOpen
      }
      return updated
    })
  }

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 w-full h-full overflow-y-auto overflow-x-hidden custom-scrollbar"
    >
      <div className="max-w-[1600px] w-full mx-auto p-4 sm:p-6 md:p-8 pt-5 sm:pt-6 md:pt-8 pb-24 md:pb-28 flex flex-col gap-6">
        <div className="bg-white dark:bg-[#0d141d]/80 rounded-3xl shadow-sm border border-slate-200 dark:border-white/10 p-5 sm:p-8 md:p-10 space-y-6 md:space-y-8">
          {/* Header + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/10 pb-6">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 shrink-0">
              Hilfe &amp; Anleitung
            </h1>

            <div className="w-full sm:w-80 md:w-96 flex flex-col gap-1.5">
              <div className="bg-slate-50/90 dark:bg-[#070c12]/70 border border-slate-200/90 dark:border-white/10 rounded-2xl p-2 flex items-center gap-2 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 transition-colors">
                <Search
                  className="w-4 h-4 text-slate-500 dark:text-slate-400 ml-1.5 shrink-0"
                  aria-hidden="true"
                />
                <input
                  id="help-search"
                  name="help-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    const next = e.target.value
                    setSearchQuery(next)
                    setIsSystemOpen(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && searchQuery) {
                      e.preventDefault()
                      setSearchQuery("")
                      setIsSystemOpen(null)
                    }
                  }}
                  aria-label="Hilfethemen durchsuchen"
                  placeholder="z. B. Teilzeit, Resturlaub, API..."
                  className="w-full min-w-0 bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 rounded-lg py-1 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("")
                      setIsSystemOpen(null)
                    }}
                    aria-label="Suche leeren"
                    className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              {query && (
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 px-2 font-mono tabular-nums">
                  {visibleTocItems.length} von {TOC_ITEMS.length} Bereichen
                </div>
              )}
            </div>
          </div>

          {/* Mobile & Tablet Jump Strip */}
          {visibleTocItems.length > 0 && (
            <nav
              aria-label="Inhaltsverzeichnis"
              className="md:hidden flex flex-wrap gap-2 pb-4 border-b border-slate-100 dark:border-white/10"
            >
              {visibleTocItems.map((item) => {
                const isActive = effectiveActiveId === item.id
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => handleJumpToSection(e, item.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold min-h-[44px] sm:min-h-0 inline-flex items-center border transition-colors ${
                      isActive
                        ? "bg-brand-500/10 border-brand-500/40 text-brand-700 dark:text-brand-300 font-bold"
                        : "bg-slate-50/90 dark:bg-[#161f28]/60 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-brand-500/40 hover:text-brand-600 dark:hover:text-brand-400"
                    }`}
                  >
                    {item.label}
                  </a>
                )
              })}
            </nav>
          )}

          {/* Main Content / Empty Search State */}
          {visibleTocItems.length === 0 ? (
            <EmptyState
              variant="subwell"
              title="Keine passenden Hilfethemen gefunden"
              description={`Für „${searchQuery.trim()}“ gibt es keinen Abschnitt. Versuche einen anderen Begriff wie Resturlaub, Teilzeit oder Packliste.`}
              actionLabel="Suche zurücksetzen"
              onAction={() => {
                setSearchQuery("")
                setIsSystemOpen(null)
              }}
            />
          ) : (
            <div className="md:flex md:items-start md:gap-10">
              {/* Desktop Sticky TOC */}
              <aside className="hidden md:block w-56 xl:w-64 shrink-0 sticky top-4 self-start">
                <nav
                  aria-label="Inhaltsverzeichnis"
                  className="flex flex-col gap-1 border-l border-slate-200/80 dark:border-white/10"
                >
                  {visibleTocItems.map((item) => {
                    const isActive = effectiveActiveId === item.id
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => handleJumpToSection(e, item.id)}
                        aria-current={isActive ? "true" : undefined}
                        className={`-ml-px pl-4 pr-3 py-2 rounded-r-lg text-sm transition-colors border-l-2 ${
                          isActive
                            ? "border-brand-500 font-bold text-brand-600 dark:text-brand-400 bg-brand-500/5"
                            : "border-transparent font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-white/25"
                        }`}
                      >
                        {item.label}
                      </a>
                    )
                  })}
                </nav>
              </aside>

              {/* Sections Column */}
              <div className="min-w-0 flex-1 max-w-4xl space-y-10">
                {/* 1. Einrichtung */}
                {isSectionVisible("einrichtung") && (
                  <section
                    id="einrichtung"
                    tabIndex={-1}
                    className="scroll-mt-6 focus:outline-none space-y-5"
                  >
                    <SectionHeading id="einrichtung-heading" title="Erste Schritte & Einrichtung" />

                    <ol className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#161f28]/60 divide-y divide-slate-200/70 dark:divide-white/10">
                      {SETUP_STEPS.map((step, index) => (
                        <li key={step.title} className="p-4 sm:p-5 flex items-start gap-4">
                          <span className="font-mono tabular-nums text-xs font-bold text-brand-700 dark:text-brand-300 bg-brand-500/10 border border-brand-500/20 rounded-md w-7 h-7 flex items-center justify-center shrink-0 mt-0.5">
                            {index + 1}
                          </span>
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                              {step.title}
                            </p>
                            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                              {step.body}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>

                    <div className="space-y-3">
                      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                        Wichtige Bedienelemente in der Kopfzeile
                      </h3>
                      <dl className="divide-y divide-slate-100 dark:divide-white/10 border-t border-b border-slate-100 dark:border-white/10">
                        {HEADER_CONTROLS.map((ctrl) => (
                          <div
                            key={ctrl.name}
                            className="py-3 grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-1 sm:gap-4"
                          >
                            <dt className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {ctrl.name}
                            </dt>
                            <dd className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {ctrl.description}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <SectionLink href="/settings" label="Zu den Einstellungen" />
                  </section>
                )}

                {/* 2. Profile & Optionen */}
                {isSectionVisible("profile") && (
                  <section
                    id="profile"
                    tabIndex={-1}
                    className="scroll-mt-6 focus:outline-none space-y-5"
                  >
                    <SectionHeading id="profile-heading" title="Profile & alle Optionen im Detail" />

                    <dl className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#161f28]/60 divide-y divide-slate-200/70 dark:divide-white/10">
                      {PROFILE_FIELDS.map((field) => {
                        const isHighlighted =
                          Boolean(query) &&
                          matchesQuery(query, field.label, field.detail, field.keywords)
                        return (
                          <div
                            key={field.label}
                            className={`p-4 sm:px-5 sm:py-3.5 grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-1 sm:gap-5 ${
                              isHighlighted ? "bg-brand-500/8 dark:bg-brand-500/12" : ""
                            }`}
                          >
                            <dt className="text-sm font-bold text-slate-800 dark:text-slate-100">
                              {field.label}
                            </dt>
                            <dd className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {field.detail}
                            </dd>
                          </div>
                        )
                      })}
                    </dl>

                    <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/90 dark:bg-[#070c12]/70 p-4 sm:p-5 space-y-1.5">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        Virtuelles Profil „AlleFerien“
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Dieses schreibgeschützte Spezialprofil blendet die Schulferien aller 16
                        Bundesländer gleichzeitig ein. Im Tooltip erscheinen kompakte Kürzel wie{" "}
                        <span className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                          Herbst - NRW, Bayern
                        </span>
                        . Klicks zum Eintragen werden ignoriert, da AlleFerien niemals in der
                        Datenbank gespeichert wird.
                      </p>
                    </div>

                    <SectionLink href="/settings" label="Profile in den Einstellungen bearbeiten" />
                  </section>
                )}

                {/* 3. Jahreskalender & Tastaturkürzel */}
                {isSectionVisible("kalender") && (
                  <section
                    id="kalender"
                    tabIndex={-1}
                    className="scroll-mt-6 focus:outline-none space-y-6"
                  >
                    <SectionHeading
                      id="kalender-heading"
                      title="Jahreskalender, Tastaturkürzel & Anzeigetipps"
                    />

                    {/* Schnelleingabe */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#161f28]/60 p-4 sm:p-5 space-y-3">
                      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                        Schnelleingabe per Tastatur und Klick
                      </h3>
                      <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        <li>
                          <span className="font-bold text-slate-800 dark:text-slate-100">
                            Ganzer Tag:
                          </span>{" "}
                          Taste gedrückt halten (zum Beispiel <Kbd>U</Kbd>) und auf das gewünschte
                          Datum klicken. Über dem Kalender zeigt ein grüner Balken den aktiven
                          Status.
                        </li>
                        <li>
                          <span className="font-bold text-slate-800 dark:text-slate-100">
                            Halber Tag (0,5):
                          </span>{" "}
                          Zusätzlich <Kbd>Shift</Kbd> gedrückt halten (zum Beispiel{" "}
                          <Kbd keys={["Shift", "U"]} />
                          ). Zwei Halbtage lassen sich am selben Datum zu einer gestapelten Zelle
                          kombinieren.
                        </li>
                        <li>
                          <span className="font-bold text-slate-800 dark:text-slate-100">
                            Löschen:
                          </span>{" "}
                          Ohne gedrückte Taste auf einen manuell eingetragenen Tag klicken. Bei zwei
                          kombinierten Halbtagen wird zuerst der zuletzt eingetragene entfernt.
                        </li>
                      </ul>
                    </div>

                    {/* Status-Kacheln */}
                    <div className="space-y-3">
                      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                        Alle Abwesenheits- und Arbeitsstatus
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {CALENDAR_STATUSES.map((status) => (
                          <div
                            key={status.label}
                            className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#161f28]/60"
                          >
                            <span
                              aria-hidden="true"
                              className={`w-9 h-7 rounded-md flex items-center justify-center text-[11px] font-mono font-bold shrink-0 shadow-xs ${status.tileClass}`}
                            >
                              {status.tileLabel}
                            </span>
                            <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 min-w-0 truncate">
                              {status.label}
                            </span>
                            {status.shortcut && (
                              <span className="ml-auto shrink-0">
                                <Kbd keys={status.shortcut} />
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Reise-Status & Sondertage */}
                    <div className="space-y-3">
                      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                        Reise-Status und Sondertage im Kalender
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {TRIP_VISUAL_EXAMPLES.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-start gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#161f28]/60"
                          >
                            <div
                              aria-hidden="true"
                              className={`relative w-10 h-8 rounded-md flex items-center justify-center text-[11px] font-mono font-bold shrink-0 ${item.tileClass}`}
                            >
                              {item.tileLabel}
                              {item.showSchoolBar && (
                                <span className="absolute bottom-1 left-1.5 right-1.5 h-[2px] bg-[#ff9f43]/70 rounded-full" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                {item.label}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                                {item.detail}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Anzeigetipps */}
                    <div className="space-y-2.5">
                      <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                        Anzeigetipps
                      </h3>
                      <ul className="list-disc list-outside ml-5 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        <li>
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            Mehrere Profile gleichzeitig:
                          </span>{" "}
                          Bei 1 bis 2 Profilen an einem Tag erscheinen die Kürzel direkt in der
                          Zelle. Ab 3 Profilen schaltet der Kalender auf kompakte farbige Streifen
                          beziehungsweise Raster nach Profilfarbe um. Der Tooltip zeigt immer
                          Wochentag, Datum, Feiertag oder Ferien und den Reisetitel.
                        </li>
                        <li>
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            Seitenleiste (Statistik &amp; Legende):
                          </span>{" "}
                          Oben rechts im Kalender schaltest du zwischen Statistik (Urlaubskonto,
                          Resturlaubs-Warnung, Monatsaufteilung) und Legende um. Unter 1280 px
                          Breite klappt sie automatisch ein und lässt sich per Button wieder öffnen.
                        </li>
                        <li>
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            Schutz vor Überschreiben:
                          </span>{" "}
                          Tage aus eingetragenen Reisen sind gegen versehentliche Klicks geschützt.
                          Einzige Ausnahme ist Krankheit über <Kbd>K</Kbd> oder{" "}
                          <Kbd keys={["Shift", "K"]} />.
                        </li>
                      </ul>
                    </div>

                    <SectionLink href="/calendar" label="Zur Kalenderansicht" />
                  </section>
                )}

                {/* 4. Reisen & Workation */}
                {isSectionVisible("reisen") && (
                  <section
                    id="reisen"
                    tabIndex={-1}
                    className="scroll-mt-6 focus:outline-none space-y-5"
                  >
                    <SectionHeading id="reisen-heading" title="Reisen, Randtage & Workation" />

                    <div className="divide-y divide-slate-100 dark:divide-white/10 border-t border-b border-slate-100 dark:border-white/10">
                      {TRIP_STATUS_BADGES.map((status) => (
                        <div
                          key={status.label}
                          className="py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
                        >
                          <span
                            className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-xs font-semibold border w-fit shrink-0 sm:w-32 ${status.badgeClass}`}
                          >
                            {status.label}
                          </span>
                          <span className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {status.description}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#161f28]/60 p-4 sm:p-5 space-y-2">
                        <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                          Dynamische Randtage (Start- &amp; Endtag)
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          Bei mehrtägigen Reisen stellst du Start- und Endtag einzeln auf Ganzer
                          Tag, Halber Tag (0,5), Abreise nach Feierabend (0 Urlaubstage) oder Vor
                          Arbeitsbeginn zurück (0 Urlaubstage). Der reale Reisezeitraum bleibt für
                          Kalender, .ics-Export, Budget und Packliste vollständig erhalten.
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#161f28]/60 p-4 sm:p-5 space-y-2">
                        <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                          Halbe Tage &amp; Workation
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          Bei halben Urlaubstagen wählst du Vormittag (AM) oder Nachmittag (PM) und
                          legst für die zweite Tageshälfte an Werktagen fest: Reguläre Arbeit,
                          Mobiles Arbeiten (M) oder Überstunden (Ü). Wochenenden und Feiertage
                          bleiben dabei unberührt.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      <p>
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          Export und Querverlinkung:
                        </span>{" "}
                        Im Bearbeitungsdialog einer gespeicherten Reise stehen direkt oberhalb des
                        Footers drei Direktaktionen bereit: Kalender (.ics) für Apple Kalender,
                        Google Kalender und Outlook sowie direkte Sprünge zum Budget und zur
                        Packliste.
                      </p>
                      <p>
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          Heatmap auf der Startseite:
                        </span>{" "}
                        Die 53-Wochen-Jahresübersicht auf Home zeigt Feierabend-Tage,
                        Workation-Splits und den Vorrang von Krankheitstagen identisch zum
                        Jahreskalender an.
                      </p>
                    </div>

                    <SectionLink href="/" label="Zur Startseite (Home)" />
                  </section>
                )}

                {/* 5. Module & Alltag */}
                {isSectionVisible("module") && (
                  <section
                    id="module"
                    tabIndex={-1}
                    className="scroll-mt-6 focus:outline-none space-y-5"
                  >
                    <SectionHeading
                      id="module-heading"
                      title="Budget, Packlisten, Statistiken & Archiv"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {APP_MODULES.map((mod) => (
                        <div
                          key={mod.title}
                          className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#161f28]/60 p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2">
                            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                              {mod.title}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {mod.description}
                            </p>
                          </div>
                          <div className="pt-3 border-t border-slate-200/70 dark:border-white/10">
                            <Link
                              href={mod.href}
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline min-h-[44px] sm:min-h-0 py-1"
                            >
                              <span>{mod.linkLabel}</span>
                              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#161f28]/60 p-5 space-y-3">
                      <div>
                        <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                          Packlisten-Symbole (Legende)
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                          Auf Smartphones werden diese Hinweise kompakt als Symbol gezeigt; ein kurzes Tippen blendet die Bezeichnung direkt ein.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {PACKING_SYMBOLS.map((sym) => {
                          const SymIcon = sym.icon
                          return (
                            <div
                              key={sym.label}
                              className="flex items-start gap-3 p-3 rounded-lg bg-white dark:bg-[#0d141d]/70 border border-slate-200/70 dark:border-white/10"
                            >
                              <span
                                className={`w-8 h-8 rounded-md inline-flex items-center justify-center shrink-0 ${sym.chipClass}`}
                                aria-hidden="true"
                              >
                                <SymIcon className="w-4 h-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                  {sym.label}
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                                  {sym.detail}
                                </p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </section>
                )}

                {/* 6. Häufige Fragen & Sonderfälle */}
                {isSectionVisible("sonderfaelle") && (
                  <section
                    id="sonderfaelle"
                    tabIndex={-1}
                    className="scroll-mt-6 focus:outline-none space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-white/10 pb-3">
                      <h2
                        id="sonderfaelle-heading"
                        className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100"
                      >
                        Häufige Fragen &amp; Sonderfälle
                      </h2>
                      <button
                        type="button"
                        onClick={handleToggleAllFaqs}
                        aria-expanded={allFaqsExpanded}
                        className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline px-2 py-1.5 rounded-lg min-h-[44px] sm:min-h-0"
                      >
                        {allFaqsExpanded ? "Alle zuklappen" : "Alle aufklappen"}
                      </button>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#161f28]/60 divide-y divide-slate-200/70 dark:divide-white/10">
                      {displayedFaqs.map((faq) => {
                        const isOpen =
                          (Boolean(query) &&
                            matchesQuery(query, faq.question, faq.answer, faq.keywords)) ||
                          Boolean(openFaqIds[faq.id])
                        return (
                          <details
                            key={faq.id}
                            open={isOpen}
                            onToggle={(e) => {
                              const next = (e.currentTarget as HTMLDetailsElement).open
                              setOpenFaqIds((prev) =>
                                prev[faq.id] === next ? prev : { ...prev, [faq.id]: next }
                              )
                            }}
                            className="group"
                          >
                            <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center gap-2.5 p-4 sm:px-5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors min-h-[44px]">
                              <ChevronDown
                                className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 -rotate-90 group-open:rotate-0 motion-safe:transition-transform motion-safe:duration-200"
                                aria-hidden="true"
                              />
                              <span>{faq.question}</span>
                            </summary>
                            <div className="px-4 sm:px-5 pb-4 pl-10 sm:pl-11 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {faq.answer}
                            </div>
                          </details>
                        )
                      })}
                    </div>
                  </section>
                )}

                {/* 7. Technische Hinweise (Standardmäßig zugeklappt) */}
                {isSectionVisible("system") && (
                  <section
                    id="system"
                    tabIndex={-1}
                    className="scroll-mt-6 focus:outline-none border-t border-slate-100 dark:border-white/10 pt-6"
                  >
                    <details
                      open={effectiveSystemOpen}
                      onToggle={(e) => {
                        const next = (e.currentTarget as HTMLDetailsElement).open
                        setIsSystemOpen(next)
                      }}
                      className="group rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#070c12]/60"
                    >
                      <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center gap-2.5 p-4 sm:px-5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition-colors min-h-[44px]">
                        <ChevronDown
                          className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 -rotate-90 group-open:rotate-0 motion-safe:transition-transform motion-safe:duration-200"
                          aria-hidden="true"
                        />
                        <span>Technische Hinweise: Passwortschutz &amp; Externe API</span>
                      </summary>

                      <div className="px-4 sm:px-5 pb-5 pl-10 sm:pl-11 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/60 dark:border-white/10 pt-4">
                        <div className="space-y-1">
                          <p className="font-bold text-slate-800 dark:text-slate-100">
                            Passwortschutz
                          </p>
                          <p>
                            Über die Umgebungsvariablen{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              AUTH_ENABLED=true
                            </code>{" "}
                            und{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              APP_PASSWORD
                            </code>{" "}
                            schützt du die App (setze{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              false
                            </code>{" "}
                            für offenen Betrieb im Heimnetz). Bleibt das Passwort bei aktiviertem
                            Schutz leer, sperrt die App den Zugriff sicherheitshalber komplett.
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="font-bold text-slate-800 dark:text-slate-100">
                            Externe API (GET /api/v1/summary)
                          </p>
                          <p>
                            Schreibgeschützter JSON-Endpunkt für Home Assistant, Smart Mirrors oder
                            eigene Dashboards. Die Authentifizierung erfolgt per{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              Authorization: Bearer &lt;API_KEY&gt;
                            </code>{" "}
                            oder{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              X-API-Key: &lt;API_KEY&gt;
                            </code>{" "}
                            (aktiviert über{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              API_KEY
                            </code>
                            ; optional{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              API_CORS_ORIGIN
                            </code>{" "}
                            und{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              TZ=Europe/Berlin
                            </code>
                            ).
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="font-bold text-slate-800 dark:text-slate-100">
                            Optionale Parameter
                          </p>
                          <p>
                            Standardmäßig liefert der Endpunkt datenschutzfreundliche Basisdaten.
                            Details rufst du gezielt per{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              ?include=trips,vacations,stats,sick,costs,packing
                            </code>{" "}
                            ab. Filtern lässt sich zusätzlich über{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              ?profile=&lt;slug&gt;
                            </code>
                            ,{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              ?year=&lt;YYYY&gt;
                            </code>
                            ,{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              ?statuses=...
                            </code>
                            ,{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              ?types=...
                            </code>
                            ,{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              ?limit=1..20
                            </code>{" "}
                            und{" "}
                            <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/10 text-slate-800 dark:text-slate-200">
                              ?expiryWarningDays=0..365
                            </code>
                            .
                          </p>
                        </div>

                        <div className="space-y-2 pt-1">
                          <p className="font-bold text-slate-800 dark:text-slate-100">
                            Deine Profil-Slugs (by_profile.&lt;slug&gt;)
                          </p>
                          {profileSlugs.length === 0 ? (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Noch keine Profile angelegt. Sobald du ein Profil erstellst, erscheint
                              hier sein Schlüssel für{" "}
                              <code className="font-mono text-xs">by_profile.&lt;slug&gt;</code>.
                            </p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {profileSlugs.map((item) => (
                                <span
                                  key={item.id}
                                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-200/60 dark:bg-white/[0.06] text-xs text-slate-800 dark:text-slate-200"
                                >
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: item.color }}
                                    aria-hidden="true"
                                  />
                                  <span className="font-medium">{item.name}</span>
                                  <code className="font-mono text-[11px] text-brand-700 dark:text-brand-300">
                                    by_profile.{item.slug}
                                  </code>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 pt-1">
                          <p className="font-bold text-slate-800 dark:text-slate-100">
                            Abgreifbare Werte im Überblick
                          </p>
                          <div className="data-table-card overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs min-w-[560px]">
                              <thead className="data-table-head">
                                <tr className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                  <th className="py-2.5 px-3 font-semibold">Feld / Pfad</th>
                                  <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                                    Bereich
                                  </th>
                                  <th className="py-2.5 px-3 font-semibold">Bedeutung</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200/70 dark:divide-white/5">
                                {API_FIELD_ROWS.map((row) => (
                                  <tr key={row.fields}>
                                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-800 dark:text-slate-100 align-top">
                                      {row.fields}
                                    </td>
                                    <td className="py-2.5 px-3 font-mono text-[11px] text-brand-700 dark:text-brand-300 whitespace-nowrap align-top">
                                      {row.scope}
                                    </td>
                                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 align-top">
                                      {row.description}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Die meisten Werte liegen sowohl auf Top-Level (Summe bzw. frühester
                            Termin) als auch einzeln pro Person unter{" "}
                            <code className="font-mono text-[11px]">profiles[]</code> und{" "}
                            <code className="font-mono text-[11px]">by_profile.&lt;slug&gt;</code>.
                            Private Notizen, Belege und das virtuelle Profil{" "}
                            <code className="font-mono text-[11px]">ALLE_FERIEN</code> werden nie
                            ausgegeben. Die vollständige Feld-Referenz steht im Repository unter{" "}
                            <code className="font-mono text-[11px]">docs/API.md</code>.
                          </p>
                        </div>

                        <details className="group/snippets pt-1 border-t border-slate-200/60 dark:border-white/10">
                          <summary className="list-none [&::-webkit-details-marker]:hidden flex items-center gap-2 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white transition-colors min-h-[44px] cursor-pointer">
                            <ChevronDown
                              className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 -rotate-90 group-open/snippets:rotate-0 motion-safe:transition-transform motion-safe:duration-200"
                              aria-hidden="true"
                            />
                            <span>Beispiel-Konfigurationen (Homepage &amp; Home Assistant)</span>
                          </summary>

                          <div className="space-y-4 pt-2 pb-1">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                  Homepage (customapi-Widget)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopySnippet("homepage", homepageSnippet)}
                                  aria-label="Homepage YAML-Beispiel kopieren"
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-200/70 dark:bg-white/10 hover:bg-slate-300/70 dark:hover:bg-white/15 transition-colors min-h-[36px] cursor-pointer"
                                >
                                  {copiedSnippet === "homepage" ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                                      <span>Kopiert</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Kopieren</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="overflow-x-auto rounded-lg bg-slate-900 dark:bg-[#04070b] text-slate-100 p-3.5 text-[11px] leading-relaxed font-mono">
                                <code>{homepageSnippet}</code>
                              </pre>
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                  Home Assistant (rest:-Integration)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopySnippet("ha", homeAssistantSnippet)}
                                  aria-label="Home Assistant YAML-Beispiel kopieren"
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-200/70 dark:bg-white/10 hover:bg-slate-300/70 dark:hover:bg-white/15 transition-colors min-h-[36px] cursor-pointer"
                                >
                                  {copiedSnippet === "ha" ? (
                                    <>
                                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                                      <span>Kopiert</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Kopieren</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="overflow-x-auto rounded-lg bg-slate-900 dark:bg-[#04070b] text-slate-100 p-3.5 text-[11px] leading-relaxed font-mono">
                                <code>{homeAssistantSnippet}</code>
                              </pre>
                            </div>
                          </div>
                        </details>
                      </div>
                    </details>
                  </section>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
