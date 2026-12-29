"use client"

import { Trip } from "@/types"
import { useStore } from "@/store/useStore"
import AvatarGroup from "@/components/ui/AvatarGroup"
import { Calendar } from "lucide-react"
import { format, parseISO, isValid } from "date-fns"
import { getTripTimeState } from "@/lib/dateUtils"
import { formatNumber } from "@/lib/budgetUtils"

interface TripCardProps {
  trip: Trip
  onClick: () => void
}

function formatTripDate(dateStr: string): string {
  const parsed = parseISO(dateStr)
  return isValid(parsed) ? format(parsed, "dd.MM.yyyy") : dateStr
}

export default function TripCard({ trip, onClick }: TripCardProps) {
  const allProfiles = useStore(state => state.profiles)

  const startDate = formatTripDate(trip.startDate)
  const endDate = formatTripDate(trip.endDate)

  const { state: timeState, label: countdownText } = getTripTimeState(trip.startDate, trip.endDate)

  const getTimeBadgeClass = () => {
    if (timeState === "active") {
      return "inline-flex items-center gap-1.5 text-[#0f766e] dark:text-[#5eead4] bg-[#f0fdfa] dark:bg-teal-500/15 border-[#0f766e]/25 dark:border-teal-400/30"
    }
    if (timeState === "past") {
      return "text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/10 border-slate-300/70 dark:border-white/10 font-mono tabular-nums"
    }
    return "text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/12 border-brand-600/25 dark:border-brand-400/25 font-mono tabular-nums"
  }

  const getStatusBadge = () => {
    switch (trip.status) {
      case "Gebucht":
        return "text-[#15803d] dark:text-[#23d160] bg-[#f0fdf4] dark:bg-[#23d160]/12 border-[#15803d]/25 dark:border-[#23d160]/25"
      case "In Planung":
        return "text-[#c2410c] dark:text-[#ff9f43] bg-[#fff7ed] dark:bg-[#ff9f43]/12 border-[#c2410c]/25 dark:border-[#ff9f43]/25"
      case "Idee":
        return "text-[#854d0e] dark:text-[#facc15] bg-[#fefce8] dark:bg-[#facc15]/15 border-[#854d0e]/25 dark:border-[#facc15]/25"
      case "Abgeschlossen":
      default:
        return "text-[#0077ad] dark:text-[#38bdf8] bg-[#f0f9ff] dark:bg-[#38bdf8]/12 border-[#0077ad]/25 dark:border-[#38bdf8]/25"
    }
  }

  // Destination formatting
  const destinationParts = [trip.country, trip.location].filter(Boolean)
  const destination = destinationParts.length > 0 ? destinationParts.join(", ") : "Nicht festgelegt"
  const transportText = trip.transport || "Nicht festgelegt"

  // Duration text
  const durationText = trip.isHalfDay 
    ? (trip.duration === 1 ? "0,5 Tag" : `${formatNumber(trip.duration * 0.5, 1, 0)} Tage`)
    : `${trip.duration} ${trip.duration === 1 ? 'Tag' : 'Tage'}`

  // Day type info string
  let dayTypeInfo = "Ganztägig"
  if (trip.isHalfDay) {
    if (trip.secondaryType === "M") {
      dayTypeInfo = "Halbtags (Urlaub + Mobiles Arbeiten)"
    } else if (trip.secondaryType === "Ü") {
      dayTypeInfo = "Halbtags (Urlaub + Überstunden)"
    } else {
      dayTypeInfo = `Halber Tag (${trip.halfDayType === "NACHMITTAG" ? "Nachmittag" : "Vormittag"})`
    }
  } else if (trip.startDayType === "NONE" && trip.endDayType === "NONE") {
    dayTypeInfo = "Abreise n. Feierabend & Rückreise früh"
  } else if (trip.startDayType === "NONE") {
    dayTypeInfo = "Abreise nach Feierabend"
  } else if (trip.endDayType === "NONE") {
    dayTypeInfo = "Rückreise vor Arbeitsbeginn"
  }

  // Map trip profile IDs to full profile objects
  const tripProfiles = (trip.profiles || [])
    .map(pRef => allProfiles.find(p => p.id === pRef.id))
    .filter(Boolean) as { id: string; name: string; color: string }[]

  return (
    <div 
      role="button"
      tabIndex={0}
      aria-label={`Reise ${trip.title} bearbeiten`}
      className="card-interactive group relative flex flex-col justify-between gap-5" 
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
    >
      <div>
        {/* Header: Status & Countdown Badges */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getStatusBadge()}`}>
            {trip.status}
          </span>
          <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getTimeBadgeClass()}`}>
            {timeState === "active" && (
              <span className="w-1.5 h-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0" aria-hidden="true" />
            )}
            {countdownText}
          </span>
        </div>
        
        {/* Title & Dates */}
        <div className="flex flex-col gap-1.5">
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate" title={trip.title}>
            {trip.title}
          </h4>
          <div className="flex items-center gap-1.5 text-sm font-medium font-mono tabular-nums text-slate-600 dark:text-slate-300">
            <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
            <span>{startDate} – {endDate}</span>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {dayTypeInfo}
          </span>
        </div>
        
        {/* Meta Grid */}
        <div className="grid grid-cols-2 gap-y-3.5 gap-x-4 pt-4 mt-4 border-t border-slate-100 dark:border-white/10">
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Dauer</span>
            <span className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200 truncate">{durationText}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Urlaubstyp</span>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{trip.travelType || trip.type}</span>
          </div>
          <div className="flex flex-col col-span-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Ziel</span>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{destination}</span>
          </div>
          <div className="flex flex-col col-span-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Transport</span>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{transportText}</span>
          </div>
        </div>
      </div>

      {/* Footer mit Teilnehmenden */}
      <div className="pt-3.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between min-h-[36px]">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Teilnehmende:</span>
        {tripProfiles.length > 0 ? (
          <AvatarGroup profiles={tripProfiles} size="xs" max={3} />
        ) : (
          <span className="text-xs text-slate-500 dark:text-slate-400">-</span>
        )}
      </div>
    </div>
  )
}

