"use client"

import * as React from "react"
import { useStore } from "@/store/useStore"
import { SHORT_MONTHS, getMonthDays } from "@/lib/dateUtils"
import { PanelRightOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import { EntryType, TripStatus } from "@/types"

import { toggleEntry, getCalendarData } from "@/app/actions"
import { isVacationCostingDay } from "@/lib/tripUtils"

const VALID_KEYS: Record<string, EntryType> = {
  'u': 'U', 
  'U': '2', // Shift+u -> halber Tag Urlaub
  'k': 'K', 
  'K': '3', // Shift+k -> halber Tag krank
  'ü': 'Ü', 
  'Ü': '4', // Shift+ü -> halber Tag Überstunden
  'b': 'B', 'B': 'B',
  'd': 'D', 'D': 'D',
  'a': 'A', 'A': 'A', // a -> Auszeit/Sabbatical
  'x': 'X', 'X': 'X',
  'm': 'M', 
  'M': '5', // Shift+m -> halber Tag mobiles arbeiten
  's': 'S', 
  'S': '6', // Shift+s -> halber Tag Sonderurlaub
}

const ENTRY_CLASSES: Record<string, string> = {
  'U': "status-u",
  '2': "status-u-2",
  'K': "status-k",
  '3': "status-k-2",
  'Ü': "status-ue",
  '4': "status-ue-2",
  'B': "status-b",
  'G': "status-b", // Backwards compat
  'D': "status-d",
  'S': "status-s",
  '6': "status-s-2",
  'X': "status-x",
  'M': "status-m",
  '5': "status-m-2",
  'A': "status-a",
  'TRIP_NONE': "trip-feierabend",
}

const HALF_TO_FULL: Record<string, string> = {
  '2': 'U',
  '3': 'K',
  '4': 'Ü',
  '5': 'M',
  '6': 'S'
}

const ENTRY_ALIASES: Record<string, string> = {
  'UE': 'Ü',
  'ue': 'Ü',
  'U-2': '2',
  'u-2': '2',
  'K-2': '3',
  'k-2': '3',
  'Ü-2': '4',
  'UE-2': '4',
  'ue-2': '4',
  'M-2': '5',
  'm-2': '5',
  'S-2': '6',
  's-2': '6',
}

const normalizeEntryCode = (code: string): string => ENTRY_ALIASES[code] || code

const HALF_TO_LABEL: Record<string, string> = {
  '2': 'U/2',
  '3': 'K/2',
  '4': 'Ü/2',
  '5': 'M/2',
  '6': 'S/2',
  'TRIP_NONE': '',
}

const TYPE_DESCRIPTIONS: Record<string, string> = {
  'U': 'Urlaub',
  '2': 'Urlaub (Halber Tag - U/2)',
  'K': 'Krankheit',
  '3': 'Krankheit (Halber Tag - K/2)',
  'Ü': 'Überstundenabbau',
  '4': 'Überstundenabbau (Halber Tag - Ü/2)',
  'M': 'Mobiles Arbeiten',
  '5': 'Mobiles Arbeiten (Halber Tag - M/2)',
  'S': 'Sonderurlaub',
  '6': 'Sonderurlaub (Halber Tag - S/2)',
  'B': 'Berufsschule',
  'D': 'Dienstreise',
  'A': 'Auszeit / Sabbatical',
  'X': 'Feiertag / Frei',
}

export default function YearCalendar() {
  const selectedYear = useStore(state => state.selectedYear)
  const activeProfileIds = useStore(state => state.activeProfileIds) || []
  const profiles = useStore(state => state.profiles) || []
  const entries = useStore(state => state.entries) || []
  const trips = useStore(state => state.trips) || []
  const addOrUpdateEntry = useStore(state => state.addOrUpdateEntry)
  const removeEntry = useStore(state => state.removeEntry)

  const holidays = useStore(state => state.holidays) || {}
  const vacations = useStore(state => state.vacations) || []
  const isSidebarOpen = useStore(state => state.isSidebarOpen)
  const toggleSidebar = useStore(state => state.toggleSidebar)
  const [pressedKey, setPressedKey] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()

  const primaryProfile = activeProfileIds.length > 0 
    ? profiles.find(p => p.id === activeProfileIds[0])
    : null;
  const stateCode = primaryProfile?.stateCode || "NW"
  const workingDaysArr = primaryProfile?.workingDays ? primaryProfile.workingDays.split(',').map(Number) : undefined

  const tripLookup = React.useMemo(() => {
    const validTripStatuses = ["In Planung", "Gebucht", "Abgeschlossen", "Idee"]
    const activeTrips = trips.filter(t => validTripStatuses.includes(t.status))
    
    const lookup: Record<string, { type: EntryType, title: string, status: TripStatus, isIdea: boolean, isPlanning: boolean, isFeierabend?: boolean }> = {}
    for (const t of activeTrips) {
      const start = new Date(t.startDate)
      const end = new Date(t.endDate)
      
      for (const p of t.profiles) {
        let current = new Date(start)
        while (current <= end) {
          const dateStr = current.toISOString().split('T')[0]
          const key = `${p.id}_${dateStr}`
          
          const isStart = dateStr === t.startDate
          const isEnd = dateStr === t.endDate
          const isStartNone = isStart && t.startDayType === "NONE"
          const isEndNone = isEnd && t.endDayType === "NONE"
          const isFeierabend = isStartNone || isEndNone

          let dayType: EntryType
          let dayTitle = t.title

          if (isFeierabend) {
            dayType = "TRIP_NONE"
            dayTitle = isStartNone 
              ? `${t.title} (Abreise nach Feierabend)` 
              : `${t.title} (Rückreise vor Arbeitsbeginn)`
          } else {
            const isStartHalf = isStart && t.startDayType === "HALF"
            const isEndHalf = isEnd && t.endDayType === "HALF"
            const isHalfDay = t.isHalfDay || isStartHalf || isEndHalf

            // Prüfung, ob für das Profil ein Arbeitstag vorliegt
            const fullProfile = profiles.find(prof => prof.id === p.id)
            const isWorkDay = fullProfile ? isVacationCostingDay(dateStr, fullProfile, holidays) : true

            if (isHalfDay && t.secondaryType && isWorkDay) {
              const mainType = mapTripTypeToEntryType(t.type, true)
              const secType = t.secondaryType === "M" ? "5" : (t.secondaryType === "Ü" ? "4" : "")
              if (secType) {
                if (t.halfDayType === "NACHMITTAG") {
                  dayType = `${secType},${mainType}`
                } else {
                  dayType = `${mainType},${secType}`
                }
              } else {
                dayType = mainType
              }
            } else {
              dayType = mapTripTypeToEntryType(t.type, isHalfDay)
            }
          }

          const existing = lookup[key]
          if (existing && !isFeierabend && existing.type.length < 5) {
            let combinedType: string
            if (t.halfDayType === "NACHMITTAG") {
              combinedType = `${existing.type},${dayType}`
            } else {
              combinedType = `${dayType},${existing.type}`
            }
            lookup[key] = {
              type: combinedType as EntryType,
              title: `${existing.title} / ${dayTitle}`,
              status: existing.status === "Idee" && t.status === "Idee" ? "Idee" : (t.status === "In Planung" || existing.status === "In Planung" ? "In Planung" : "Gebucht"),
              isIdea: existing.isIdea && (t.status === "Idee"),
              isPlanning: existing.isPlanning || (t.status === "In Planung"),
              isFeierabend: false
            }
          } else {
            lookup[key] = { 
              type: dayType, 
              title: dayTitle, 
              status: t.status,
              isIdea: t.status === "Idee",
              isPlanning: t.status === "In Planung",
              isFeierabend
            }
          }
          current.setUTCDate(current.getUTCDate() + 1)
        }
      }
    }
    return lookup
  }, [trips, holidays, profiles])

  const entryLookup = React.useMemo(() => {
    const lookup: Record<string, EntryType> = {}
    for (const e of entries) {
      const key = `${e.profileId}_${e.date}`
      lookup[key] = e.type
    }
    return lookup
  }, [entries])

  function mapTripTypeToEntryType(type: string, isHalfDay?: boolean): EntryType {
    switch (type) {
      case "Urlaub": return isHalfDay ? "2" : "U"
      case "Mobiles Arbeiten": return isHalfDay ? "5" : "M"
      case "Sonderurlaub": return isHalfDay ? "6" : "S"
      case "Überstundenabbau": return isHalfDay ? "4" : "Ü"
      case "Sabbatical": return isHalfDay ? "5" : "A"
      case "Krankheit":
      case "Krank": return isHalfDay ? "3" : "K"
      default: return isHalfDay ? "2" : "U"
    }
  }



  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input
      if (document.activeElement?.tagName === 'INPUT') return
      setPressedKey(e.key)
    }
    const handleKeyUp = () => setPressedKey(null)

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    // Clear key if window loses focus
    window.addEventListener('blur', handleKeyUp)
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleKeyUp)
    }
  }, [])

  const handleCellClick = (date: string) => {
    if (activeProfileIds.length === 0) return

    startTransition(async () => {
      const type = pressedKey ? VALID_KEYS[pressedKey] : null
      if (pressedKey && !type) return // Invalid key pressed

      for (const pId of activeProfileIds) {
        if (pId === 'ALLE_FERIEN') continue
        const profile = profiles.find(p => p.id === pId)
        if (!profile || selectedYear < profile.startYear) continue

        // Block if covered by a trip (Exception: illness entry K or 3 overrides vacation, or deleting illness)
        const isTripBlock = tripLookup[`${pId}_${date}`]
        const existing = entries.find(e => e.date === date && e.profileId === pId)
        if (isTripBlock) {
          const isSickKey = type === 'K' || type === '3'
          const isDeletingSick = !type && existing && (existing.type.includes('K') || existing.type.includes('3'))
          if (!isSickKey && !isDeletingSick) {
            continue
          }
        }

        let newType: string | null = null

        if (!type) {
          // Deleting (LIFO)
          if (existing) {
             const parts = existing.type.split(',')
             if (parts.length > 1) {
               parts.pop() // remove the last one added
               newType = parts.join(',')
             } else {
               newType = null // fully delete
             }
          }
        } else {
          // Adding (LIFO stack)
          if (existing) {
            const isHalfDay = ['2','3','4','5','6'].includes(type)
            if (!isHalfDay) {
              newType = type // Full day overwrites everything
            } else {
              const parts = existing.type.split(',')
              const allHalfDays = parts.every(p => ['2','3','4','5','6'].includes(p))
              if (!allHalfDays) {
                 newType = type // Full day was there, overwrite with half day
              } else {
                 parts.push(type)
                 if (parts.length > 2) {
                   parts.shift() // Remove the oldest one
                 }
                 newType = parts.join(',')
              }
            }
          } else {
            newType = type
          }
        }

        // Optimistic UI
        if (!newType) {
          if (existing) removeEntry(existing.id)
        } else {
          if (existing) {
            addOrUpdateEntry({ ...existing, type: newType })
          } else {
            const tempId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 'temp_' + Date.now().toString(36) + Math.random().toString(36).substring(2)
            addOrUpdateEntry({ id: tempId, date, type: newType, profileId: pId })
          }
        }

        // Persist to DB
        const result = await toggleEntry(date, newType, pId)
        if (result.success && result.entry) {
          addOrUpdateEntry({
            id: result.entry.id,
            date: result.entry.date,
            type: result.entry.type,
            profileId: result.entry.profileId
          })
        }
      }
    })
  }

  return (
    <div className="flex-1 flex flex-col p-2 sm:p-4 md:p-6 lg:p-8 pt-1 sm:pt-2 md:pt-4 overflow-hidden select-none">
      <div className="flex items-center justify-between gap-2 pb-2 sm:pb-4 shrink-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <h1 className="font-bold text-slate-800 dark:text-slate-100 text-lg sm:text-xl tracking-tight">
            Jahresübersicht {selectedYear}
          </h1>
          {pressedKey && VALID_KEYS[pressedKey] && (
            <div className="text-xs bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 px-3 py-1 rounded-lg font-medium shadow-xs animate-in fade-in">
              Aktiv: <strong className="font-bold">{TYPE_DESCRIPTIONS[VALID_KEYS[pressedKey]] || VALID_KEYS[pressedKey]}</strong> (Klicken zum Einfügen)
            </div>
          )}
        </div>
        {!isSidebarOpen && (
          <button
            type="button"
            onClick={toggleSidebar}
            className="btn-glass inline-flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 px-2.5 sm:px-3 py-1.5 min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 cursor-pointer rounded-lg shrink-0"
            title="Seitenleiste einblenden (Statistik & Legende)"
            aria-label="Seitenleiste einblenden"
          >
            <PanelRightOpen size={15} className="text-brand-500 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Info &amp; Legende</span>
          </button>
        )}
      </div>
      
      <div className="flex-1 flex flex-col min-h-0 overflow-x-auto overflow-y-auto custom-scrollbar -webkit-overflow-scrolling-touch pr-2 pb-4">
        {/* Header (Tage 1-31) */}
        <div className="grid grid-cols-[38px_repeat(31,minmax(24px,1fr))] md:grid-cols-[48px_repeat(31,minmax(35px,1fr))] min-w-max gap-1 md:gap-1.5 mb-2 shrink-0 sticky top-0 z-30 bg-transparent">
          <div className="bg-transparent flex items-center sticky left-0 z-30" />
          {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
            <div key={day} className="bg-transparent flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-300 md:text-slate-600 dark:md:text-slate-300 md:font-semibold">
              {day}
            </div>
          ))}
        </div>

        {/* Monate 1-12 */}
        <div className="flex flex-col gap-1.5">
          {SHORT_MONTHS.map((monthName, monthIndex) => {
            const days = getMonthDays(selectedYear, monthIndex, workingDaysArr)
            
            return (
              <div key={monthIndex} className="grid grid-cols-[38px_repeat(31,minmax(24px,1fr))] md:grid-cols-[48px_repeat(31,minmax(35px,1fr))] min-w-max gap-1 md:gap-1.5">
                {/* Monatsname */}
                <div className={cn(
                  "h-[40px] flex items-center text-xs md:text-sm sticky left-0 z-20 transition-colors",
                  "rounded-md border border-stone-200/80 bg-stone-100 text-slate-500 font-bold shadow-xs px-1.5",
                  "dark:bg-[#050a0f] dark:border-slate-800/80 dark:text-slate-300",
                  "md:rounded-none md:border-0 md:shadow-none md:bg-transparent dark:md:bg-transparent md:text-slate-600 dark:md:text-slate-300 md:font-semibold md:px-1"
                )}>
                  {monthName}
                </div>
                
                {/* Tage */}
                {days.map((dayObj, i) => {
                  if (!dayObj.isValid) {
                    return (
                      <div key={i} className="rounded-md pointer-events-none bg-transparent border-0 shadow-none opacity-0" />
                    )
                  }

                  const holidayName = holidays ? holidays[dayObj.date] : null
                  const isHoliday = !!holidayName
                  
                  // Prüfen ob der Tag in den Schulferien liegt
                  const activeVacations = (vacations || []).filter(v => dayObj.date >= v.start && dayObj.date <= v.end)
                  const isVacation = activeVacations.length > 0

                      // Tooltip Format: Wochentag, DD.MM.YYYY
                      const dateObj = new Date(dayObj.date)
                      const weekday = dateObj.toLocaleDateString('de-DE', { weekday: 'long' })
                      const weekdayShort = dateObj.toLocaleDateString('de-DE', { weekday: 'short' })
                      const formattedDate = dateObj.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
                      
                      let tooltip = `${weekday}, ${formattedDate}`
                      if (holidayName) {
                        tooltip += ` - ${holidayName}`
                      } else if (activeVacations.length > 0) {
                        if (stateCode === 'ALL') {
                          const stateMapper: Record<string, string> = {
                            BW: "BaWü", BY: "Bayern", BE: "Berlin", BB: "Brandenb.", HB: "Bremen",
                            HH: "Hamburg", HE: "Hessen", MV: "MeckPom", NI: "Nds", NW: "NRW",
                            RP: "RLP", SL: "Saarl.", SN: "Sachsen", ST: "Sachs-Anh.", SH: "SH", TH: "Thür."
                          }
                          const grouped = activeVacations.reduce((acc, v) => {
                            // Extract just "Herbst" from "Herbstferien" to keep it short if possible
                            const shortName = v.name.replace('ferien', '').trim()
                            if (!acc[shortName]) acc[shortName] = []
                            const stateCode = v.stateCode;
                            if (stateCode && !acc[shortName].includes(stateCode)) acc[shortName].push(stateCode)
                            return acc
                          }, {} as Record<string, string[]>)
                          
                          const vStrings = Object.entries(grouped).map(([name, codes]) => {
                            const shortCodes = codes.map(c => stateMapper[c] || c).join(', ')
                            return `${name} - ${shortCodes}`
                          })
                          tooltip += ` - ${vStrings.join(' | ')}`
                        } else {
                          tooltip += ` - ${activeVacations[0].name}`
                        }
                      }

                      return (
                        <div 
                          key={dayObj.date} 
                          onClick={() => {
                            // If all active profiles are blocked by a trip, ignore click entirely.
                            // But handleCellClick already skips individual profiles if blocked.
                            handleCellClick(dayObj.date)
                          }}
                          className={cn(
                            "flex flex-col relative group cursor-pointer overflow-hidden rounded-md h-[40px]",
                            "bg-stone-100 dark:bg-[var(--surface)] border border-stone-200 dark:border-white/5",
                            "hover:bg-stone-200 dark:hover:bg-[var(--surface-bright)] hover:-translate-y-[1px] hover:shadow-md transition-all duration-200",
                            dayObj.isWeekend && "cell-weekend",
                            isHoliday && "cell-feiertag"
                          )}
                          title={tooltip}
                        >
                          {/* Schulferien Indikator */}
                          {isVacation && (
                            <div className="absolute bottom-1 left-1.5 right-1.5 h-[2px] bg-[#ff9f43]/70 rounded-full pointer-events-none z-20" />
                          )}

                          {/* Feiertags Indikator */}
                          {isHoliday && (
                            <div className="absolute top-0 right-0 left-0 text-[8px] leading-tight text-center text-[#ff7b72] font-medium truncate px-0.5 opacity-0 group-hover:opacity-100 pointer-events-none z-10 transition-opacity">
                              {holidayName.length > 5 ? holidayName.substring(0, 4) + '.' : holidayName}
                            </div>
                          )}

                          {/* Zellen-Inhalt für aktive Profile */}
                          <div className={cn("z-10 w-full h-full justify-center overflow-hidden", 
                            (() => {
                              const dayEntriesCount = activeProfileIds.filter(pId => {
                                const p = profiles.find(pr => pr.id === pId)
                                if (!p || selectedYear < p.startYear) return false
                                const lKey = `${pId}_${dayObj.date}`
                                return tripLookup[lKey] || entryLookup[lKey]
                              }).length

                              if (dayEntriesCount <= 2) return "flex flex-col gap-0.5 p-0.5"
                              if (dayEntriesCount === 3) return "flex flex-col gap-px p-0"
                              if (dayEntriesCount === 4) return "grid grid-cols-2 grid-rows-2 gap-px p-0"
                              if (dayEntriesCount === 5) return "flex flex-col gap-px p-0"
                              if (dayEntriesCount >= 6) return "grid grid-cols-3 grid-rows-2 gap-px p-0"
                              return "flex flex-col gap-px p-0"
                            })()
                          )}>
                            {(() => {
                              const dayEntriesCount = activeProfileIds.filter(pId => {
                                const p = profiles.find(pr => pr.id === pId)
                                if (!p || selectedYear < p.startYear) return false
                                const lKey = `${pId}_${dayObj.date}`
                                return tripLookup[lKey] || entryLookup[lKey]
                              }).length
                              const isCompact = dayEntriesCount > 2

                              return activeProfileIds.map(profileId => {
                                const profile = profiles.find(p => p.id === profileId)
                                if (!profile || selectedYear < profile.startYear) return null

                                const lookupKey = `${profileId}_${dayObj.date}`
                                const manualEntry = entryLookup[lookupKey]
                                const tripEntry = tripLookup[lookupKey]

                                // Stufe 2: Krankheit bricht Urlaub!
                                // Manuelle Krankheits-Einträge haben visuell und rechnerisch Vorrang vor Reisen
                                let entryType: string | null = null
                                let isFeierabend = false
                                let cellTitle: string | undefined = undefined

                                if (manualEntry && (manualEntry.includes('K') || manualEntry.includes('3'))) {
                                  entryType = manualEntry
                                  cellTitle = tripEntry ? `${weekdayShort} ${formattedDate} - Krankheit (während ${tripEntry.title})` : undefined
                                } else if (tripEntry) {
                                  entryType = tripEntry.type
                                  isFeierabend = Boolean(tripEntry.isFeierabend)
                                  cellTitle = `${weekdayShort} ${formattedDate} - ${tripEntry.title}`
                                } else if (manualEntry) {
                                  entryType = manualEntry
                                }
                                
                                if (!entryType) return null
                                const parts = entryType.split(',').map(normalizeEntryCode)

                                const isIdea = Boolean(tripEntry?.isIdea)
                                const isPlanning = Boolean(tripEntry?.isPlanning)

                                // Render stacked half-days (from manual entries or merged half-day trips / workations)
                                if (parts.length === 2) {
                                  const getStackedClass = (part: string) => {
                                    const fullPart = HALF_TO_FULL[part] || part
                                    if (isIdea && (part === '2' || part === '1' || part === 'U')) return "trip-idea"
                                    if (isPlanning && (part === '2' || part === '1' || part === 'U')) return "trip-planning"
                                    return ENTRY_CLASSES[fullPart] || "bg-slate-200 text-slate-700 dark:text-slate-200"
                                  }
                                  const getStackedLabel = (part: string) => {
                                    if (isCompact) return ""
                                    const baseLbl = HALF_TO_LABEL[part] || part
                                    if (isIdea && (part === '2' || part === '1' || part === 'U')) return `${baseLbl}?`
                                    return baseLbl
                                  }

                                  const typeClass1 = getStackedClass(parts[0])
                                  const typeClass2 = getStackedClass(parts[1])
                                  return (
                                    <div key={profileId} className={cn("flex flex-col rounded-md overflow-hidden border-solid shadow-sm w-full h-full", 
                                      isCompact ? "border-[1px] flex-1" : "border-2 shrink-0 flex-1",
                                      tripEntry ? "opacity-95" : ""
                                    )} style={{ borderColor: profile.color }}
                                      title={cellTitle}
                                    >
                                      <div className={cn("flex-1 flex items-center justify-center font-bold w-full leading-none", typeClass1, isCompact ? "text-[0px]" : "text-[8px]")}>
                                        {getStackedLabel(parts[0])}
                                      </div>
                                      <div className={cn("flex-1 flex items-center justify-center font-bold w-full leading-none", typeClass2, isCompact ? "text-[0px]" : "text-[8px]")}>
                                        {getStackedLabel(parts[1])}
                                      </div>
                                    </div>
                                  )
                                }
                                
                                const normType = normalizeEntryCode(entryType)
                                let typeClass: string
                                let label = HALF_TO_LABEL[normType] || normType

                                if (isFeierabend) {
                                  typeClass = ENTRY_CLASSES['TRIP_NONE']
                                } else if (isIdea) {
                                  typeClass = (normType === '2' || normType === '5' || normType === '4' || normType === '6') ? "trip-idea-2" : "trip-idea"
                                  label = `${label}?`
                                } else if (isPlanning) {
                                  typeClass = (normType === '2' || normType === '5' || normType === '4' || normType === '6') ? "trip-planning-2" : "trip-planning"
                                } else {
                                  typeClass = ENTRY_CLASSES[normType] || "bg-slate-200 text-slate-700 dark:text-slate-200"
                                }
                                
                                return (
                                  <div 
                                    key={profileId} 
                                    className={cn(
                                      "flex items-center justify-center font-bold rounded-md border-solid shadow-sm w-full h-full",
                                      isCompact ? "border-[1px] text-[0px] flex-1" : "border-2 shrink-0 flex-1 text-[10px]",
                                      typeClass,
                                      tripEntry ? "opacity-95" : "",
                                      isFeierabend && "border-2"
                                    )}
                                    style={{ borderColor: profile.color }}
                                    title={cellTitle}
                                  >
                                    {!isCompact && !isFeierabend && label}
                                  </div>
                                )
                              })
                            })()}
                          </div>
                        </div>
                      )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

