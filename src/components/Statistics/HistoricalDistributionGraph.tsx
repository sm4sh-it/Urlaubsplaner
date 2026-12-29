"use client"

import { useStore } from "@/store/useStore"
import { useState, useMemo } from "react"
import { SHORT_MONTHS } from "@/lib/dateUtils"
import { isVacationCostingDay } from "@/lib/tripUtils"
import { Parasol, Bandage } from "lucide-react"

export default function HistoricalDistributionGraph() {
  const [viewMode, setViewMode] = useState<'Urlaub' | 'Krankheit'>('Urlaub')
  const entries = useStore(state => state.entries)
  const trips = useStore(state => state.trips)
  const profiles = useStore(state => state.profiles)
  const holidays = useStore(state => state.holidays)
  const activeProfileIds = useStore(state => state.activeProfileIds)

  // Use the first active profile
  const activeProfile = profiles.find(p => p.id === activeProfileIds[0])

  const { levels, quantileThresholds } = useMemo(() => {
    if (!activeProfile) return { levels: new Map<string, number>(), quantileThresholds: [] }

    // Use a Set of YYYY-MM-DD to avoid double counting
    const uniqueDates = new Set<string>()

    // 1. Process Manual Entries
    entries.forEach(e => {
      if (e.profileId !== activeProfile.id) return
      
      let hasVacation = false
      let hasSickness = false

      e.type.split(',').forEach(part => {
        if (part === 'U' || part === '2') hasVacation = true
        if (part === 'K' || part === '3') hasSickness = true
      })

      if (viewMode === 'Urlaub' && hasVacation) {
        if (isVacationCostingDay(e.date, activeProfile, holidays)) {
          uniqueDates.add(e.date)
        }
      } else if (viewMode === 'Krankheit' && hasSickness) {
        // Sickness counts on any day it is entered
        uniqueDates.add(e.date)
      }
    })

    // 2. Process Trips (Only for Vacation)
    if (viewMode === 'Urlaub') {
      const validTripStatuses = ["In Planung", "Gebucht", "Abgeschlossen"]
      const validTypes = ["Urlaub", "Sonderurlaub", "Sabbatical", "Überstundenabbau", "Wanderurlaub", "Städtetrip", "Strandurlaub", "Heimatbesuch", "Rundreise", "Skiurlaub", "Wellness", "Roadtrip", "Aktivurlaub", "Kombi-Reise"]
      
      trips.forEach(t => {
        if (!validTripStatuses.includes(t.status)) return
        if (!validTypes.includes(t.type)) return
        if (!t.profiles.some(p => p.id === activeProfile.id)) return

        const start = new Date(t.startDate)
        const end = new Date(t.endDate)
        
        for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
          const dateStr = d.toISOString().split('T')[0]
          
          if (isVacationCostingDay(dateStr, activeProfile, holidays)) {
            uniqueDates.add(dateStr)
          }
        }
      })
    }

    // Accumulate frequencies per day of year (MM-DD)
    const frequencies = new Map<string, number>()
    uniqueDates.forEach(dateStr => {
      const mmdd = dateStr.substring(5) // Extract MM-DD
      frequencies.set(mmdd, (frequencies.get(mmdd) || 0) + 1)
    })

    // Calculate Percentiles
    const values = Array.from(frequencies.values()).sort((a, b) => a - b)
    
    // Fallback if no data
    if (values.length === 0) {
      return { levels: new Map<string, number>(), quantileThresholds: [0, 0, 0, 0] }
    }

    const getQuantile = (q: number) => {
      const pos = (values.length - 1) * q
      const base = Math.floor(pos)
      const rest = pos - base
      if (values[base + 1] !== undefined) {
        return values[base] + rest * (values[base + 1] - values[base])
      } else {
        return values[base]
      }
    }

    const q25 = getQuantile(0.25)
    const q50 = getQuantile(0.50)
    const q75 = getQuantile(0.75)
    const q100 = values[values.length - 1]

    const quantileThresholds = [q25, q50, q75, q100]

    // Assign level 1 to 4
    const levelsMap = new Map<string, number>()
    frequencies.forEach((count, mmdd) => {
      if (count === 0) {
        levelsMap.set(mmdd, 0)
      } else if (count <= q25) {
        levelsMap.set(mmdd, 1)
      } else if (count <= q50) {
        levelsMap.set(mmdd, 2)
      } else if (count <= q75) {
        levelsMap.set(mmdd, 3)
      } else {
        levelsMap.set(mmdd, 4)
      }
    })

    return { levels: levelsMap, quantileThresholds }
  }, [entries, trips, viewMode, activeProfile, holidays])

  if (!activeProfile) {
    return (
      <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-6 flex flex-col min-h-[400px]">
        <div className="text-slate-500 dark:text-slate-400">Bitte wähle ein Profil aus.</div>
      </div>
    )
  }

  // Generate grid for rendering: 12 Columns (Months), 31 Rows (Days)
  // We'll iterate by columns for each month, and then rows for each day.
  const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  
  const getLevelClass = (level: number) => {
    if (level === 0) return 'bg-slate-100 dark:bg-[#2d333b]' // Base empty color
    if (viewMode === 'Urlaub') {
      return `vacation-${level}`
    } else {
      return `sick-${level}`
    }
  }

  return (
    <div className="bg-white dark:bg-[#161f28]/70 rounded-xl border border-slate-200 dark:border-white/10 px-3.5 xs:px-4 xl:px-3.5 2xl:px-4 pt-5 sm:pt-6 pb-4 sm:pb-5 flex flex-col shadow-sm justify-start w-full h-full">
      <div className="flex flex-col items-center gap-3 mb-5">
        <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">
          {viewMode === 'Urlaub' ? 'Urlaubsverteilung über die Jahre' : 'Krankheitsverteilung über die Jahre'}
        </h3>

        <div className="flex bg-slate-100 dark:bg-white/10 rounded-xl p-1 gap-1">
          <button
            type="button"
            onClick={() => setViewMode('Urlaub')}
            className={`flex items-center gap-2 px-3.5 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
              viewMode === 'Urlaub' 
                ? 'bg-[#238636] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10'
            }`}
          >
            <Parasol className="w-4 h-4" aria-hidden="true" /> Urlaub
          </button>
          <button
            type="button"
            onClick={() => setViewMode('Krankheit')}
            className={`flex items-center gap-2 px-3.5 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer ${
              viewMode === 'Krankheit' 
                ? 'bg-[#da3633] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10'
            }`}
          >
            <Bandage className="w-4 h-4" aria-hidden="true" /> Krankheit
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center my-auto w-full overflow-x-auto">
        <div className="w-full min-w-[282px] max-w-[348px] mx-auto">
          <div className="grid grid-cols-12 gap-x-1.5 xs:gap-x-2 sm:gap-x-1.5 md:gap-x-2 xl:gap-x-1.5 2xl:gap-x-2 mb-2">
            {SHORT_MONTHS.map((m, i) => (
              <div
                key={i}
                className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 text-center leading-none whitespace-nowrap flex justify-center overflow-visible select-none"
              >
                {m}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-12 gap-x-1.5 xs:gap-x-2 sm:gap-x-1.5 md:gap-x-2 xl:gap-x-1.5 2xl:gap-x-2">
            {SHORT_MONTHS.map((_, mIdx) => (
              <div key={mIdx} className="flex flex-col gap-1.5">
                {Array.from({ length: 31 }).map((_, dIdx) => {
                  const day = dIdx + 1
                  const maxDays = daysInMonth[mIdx]
                  if (day > maxDays) {
                    return <div key={dIdx} className="aspect-square w-full rounded-md invisible" aria-hidden="true" />
                  }

                  const mmdd = `${String(mIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                  const level = levels.get(mmdd) || 0

                  return (
                    <div
                      key={dIdx}
                      className={`aspect-square w-full rounded-md transition-colors duration-300 ${getLevelClass(level)}`}
                      title={`${day}. ${SHORT_MONTHS[mIdx]}: ${levels.has(mmdd) ? levels.get(mmdd) : 0} Einträge (Level ${level})`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <span>Selten</span>
        <div className="flex gap-1 mx-1">
          <div className="w-3.5 h-3.5 rounded-md bg-slate-100 dark:bg-[#2d333b]" />
          <div className={`w-3.5 h-3.5 rounded-md ${viewMode === 'Urlaub' ? 'vacation-1' : 'sick-1'}`} />
          <div className={`w-3.5 h-3.5 rounded-md ${viewMode === 'Urlaub' ? 'vacation-2' : 'sick-2'}`} />
          <div className={`w-3.5 h-3.5 rounded-md ${viewMode === 'Urlaub' ? 'vacation-3' : 'sick-3'}`} />
          <div className={`w-3.5 h-3.5 rounded-md ${viewMode === 'Urlaub' ? 'vacation-4' : 'sick-4'}`} />
        </div>
        <span>Häufig</span>
      </div>
    </div>
  )
}
