import { getDaysInMonth, isWeekend as isWeekendFns, format, parseISO, differenceInCalendarDays } from "date-fns"

export const MONTHS = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember"
]

export const SHORT_MONTHS = [
  "Jan", "Feb", "Mär", "Apr", "Mai", "Jun",
  "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"
]

export function getMonthDays(year: number, monthIndex: number, workingDaysArr?: number[]) {
  const daysInMonth = getDaysInMonth(new Date(year, monthIndex))
  const days = []
  
  for (let d = 1; d <= 31; d++) {
    if (d <= daysInMonth) {
      const date = new Date(year, monthIndex, d)
      
      let isWknd = false
      if (workingDaysArr) {
        let dow = date.getDay()
        if (dow === 0) dow = 7
        isWknd = !workingDaysArr.includes(dow)
      } else {
        isWknd = isWeekendFns(date)
      }

      days.push({
        day: d,
        date: format(date, 'yyyy-MM-dd'),
        isWeekend: isWknd,
        isValid: true
      })
    } else {
      days.push({
        day: d,
        date: "",
        isWeekend: false,
        isValid: false
      })
    }
  }
  
  return days
}

export type TripTimeState = "upcoming" | "active" | "past"

export function getLocalTodayStr(now: Date = new Date()): string {
  return format(now, "yyyy-MM-dd")
}

export function getTripTimeState(
  startDate: string,
  endDate: string,
  todayStr: string = getLocalTodayStr()
): { state: TripTimeState; label: string } {
  const effectiveEnd = endDate && endDate >= startDate ? endDate : startDate

  if (todayStr > effectiveEnd) {
    return { state: "past", label: "Vergangen" }
  }

  if (todayStr >= startDate && todayStr <= effectiveEnd) {
    return {
      state: "active",
      label: startDate === effectiveEnd ? "Heute" : "Läuft gerade",
    }
  }

  const diffDays = differenceInCalendarDays(parseISO(startDate), parseISO(todayStr))
  if (diffDays === 1) {
    return { state: "upcoming", label: "Morgen" }
  }
  if (diffDays < 30) {
    return { state: "upcoming", label: `In ${diffDays} Tagen` }
  }
  const diffMonths = Math.round(diffDays / 30)
  return {
    state: "upcoming",
    label: `In ${diffMonths} ${diffMonths === 1 ? "Monat" : "Monaten"}`,
  }
}
