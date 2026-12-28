"use client"

import * as React from "react"
import { Profile } from "@/types"
import { deleteProfile } from "@/app/actions"
import { useRouter } from "next/navigation"
import { useStore } from "@/store/useStore"
import {
  Users,
  UserPlus,
  Edit3,
  Trash2,
  Database,
  RefreshCw,
  MapPin,
  Calendar,
  Check,
} from "lucide-react"
import ProfileModal from "@/components/Settings/ProfileModal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import Avatar from "@/components/ui/Avatar"

const STATE_NAMES: Record<string, string> = {
  BW: "Baden-Württemberg",
  BY: "Bayern",
  BE: "Berlin",
  BB: "Brandenburg",
  HB: "Bremen",
  HH: "Hamburg",
  HE: "Hessen",
  MV: "Mecklenburg-Vorpommern",
  NI: "Niedersachsen",
  NW: "Nordrhein-Westfalen",
  RP: "Rheinland-Pfalz",
  SL: "Saarland",
  SN: "Sachsen",
  ST: "Sachsen-Anhalt",
  SH: "Schleswig-Holstein",
  TH: "Thüringen",
}

const DAY_LABELS: Record<number, string> = {
  1: "Mo",
  2: "Di",
  3: "Mi",
  4: "Do",
  5: "Fr",
  6: "Sa",
  7: "So",
}

export default function SettingsClient({ initialProfiles }: { initialProfiles: Profile[] }) {
  const router = useRouter()
  const [profiles, setProfiles] = React.useState<Profile[]>(initialProfiles)

  // Modal State
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [profileToEdit, setProfileToEdit] = React.useState<Profile | null>(null)
  const [profileToDelete, setProfileToDelete] = React.useState<{ id: string; name: string } | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)

  // Sync State
  const [isSyncing, setIsSyncing] = React.useState(false)
  const [syncFeedback, setSyncFeedback] = React.useState<string | null>(null)

  const handleOpenAdd = () => {
    setProfileToEdit(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (profile: Profile) => {
    setProfileToEdit(profile)
    setIsModalOpen(true)
  }

  const handleSaveSuccess = (savedProfile: Profile) => {
    const isEdit = profiles.some((p) => p.id === savedProfile.id)
    if (isEdit) {
      setProfiles((prev) => prev.map((p) => (p.id === savedProfile.id ? savedProfile : p)))
    } else {
      setProfiles((prev) => [...prev, savedProfile])
    }
  }

  const handleConfirmDelete = async () => {
    if (!profileToDelete) return
    setIsDeleting(true)
    try {
      await deleteProfile(profileToDelete.id)
      setProfiles((prev) => prev.filter((p) => p.id !== profileToDelete.id))
      useStore.getState().addToast({
        type: "info",
        title: "Profil gelöscht",
        description: `Profil "${profileToDelete.name}" und zugehörige Daten wurden entfernt.`,
      })
      setProfileToDelete(null)
      router.refresh()
    } catch (err: any) {
      console.error("Fehler beim Löschen:", err)
      useStore.getState().addToast({
        type: "error",
        title: "Fehler beim Löschen",
        description: err.message || "Fehler beim Löschen des Profils.",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSyncData = async () => {
    const statesToSync = Array.from(new Set(profiles.map((p) => p.stateCode)))
    if (statesToSync.length === 0) return

    setIsSyncing(true)
    setSyncFeedback(null)

    try {
      const year = new Date().getFullYear()
      const { syncCalendarData } = await import("@/app/actions")
      let allOk = true
      for (const state of statesToSync) {
        const res = await syncCalendarData(year, state)
        if (!res.success) allOk = false
      }

      if (allOk) {
        const msg = `Feiertage & Ferien für ${statesToSync.length} Bundesländer (Jahr ${year}) erfolgreich synchronisiert!`
        setSyncFeedback(msg)
        useStore.getState().addToast({
          type: "success",
          title: "Kalenderdaten synchronisiert",
          description: msg,
        })
      } else {
        setSyncFeedback("Einige Daten konnten nicht synchronisiert werden.")
        useStore.getState().addToast({
          type: "error",
          title: "Fehler bei der Synchronisation",
          description: "Einige Daten konnten nicht vollständig geladen werden.",
        })
      }
      setTimeout(() => setSyncFeedback(null), 5000)
    } catch (err: any) {
      console.error("Fehler bei der Synchronisation:", err)
      setSyncFeedback("Fehler bei der Synchronisation.")
      useStore.getState().addToast({
        type: "error",
        title: "Fehler bei der Synchronisation",
        description: err.message || "Die Feiertage & Ferientermine konnten nicht geladen werden.",
      })
      setTimeout(() => setSyncFeedback(null), 5000)
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100">
            Profile &amp; Urlaubskonten ({profiles.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Verwalte Urlaubsansprüche, Arbeitstage und Feiertagszuordnungen für alle Personen.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="btn-glass w-full sm:w-auto inline-flex items-center justify-center gap-2 font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 shrink-0 min-h-[44px] sm:min-h-0"
        >
          <UserPlus className="w-4 h-4 text-brand-500" aria-hidden="true" />
          <span>Neues Profil anlegen</span>
        </button>
      </div>

      {/* Profile Cards Grid */}
      {profiles.length === 0 ? (
        <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-12 text-center flex flex-col items-center justify-center shadow-xs">
          <div className="w-14 h-14 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-4">
            <Users className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
            Noch keine Profile angelegt
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            Lege dein erstes Profil an, um Urlaube, Feiertage und Arbeitszeiten im Kalender zu planen.
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="mt-6 btn-glass inline-flex items-center gap-2 font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200"
          >
            <UserPlus className="w-4 h-4 text-brand-500" aria-hidden="true" />
            <span>Jetzt Profil anlegen</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((p) => {
            const workingDayNumbers = p.workingDays
              ? p.workingDays.split(",").map(Number).filter(Boolean)
              : [1, 2, 3, 4, 5]
            const stateName = STATE_NAMES[p.stateCode] || p.stateCode

            return (
              <div
                key={p.id}
                className="group relative bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 hover:border-brand-500/40 rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-xl hover:shadow-brand-500/5 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Card Header: Avatar, Name, Bundesland & Actions */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Avatar name={p.name} color={p.color || "#10b981"} size="lg" />
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 truncate">
                          {p.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="truncate">{stateName} ({p.stateCode})</span>
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(p)}
                        aria-label={`Profil ${p.name} bearbeiten`}
                        className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                        title="Profil bearbeiten"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setProfileToDelete({ id: p.id, name: p.name })}
                        aria-label={`Profil ${p.name} löschen`}
                        className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center"
                        title="Profil löschen"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Leave Allowance Metrics (hairline, no nested box) */}
                  <div className="grid grid-cols-2 gap-3 pt-4 mt-4 border-t border-slate-100 dark:border-white/10 mb-4">
                    <div>
                      <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
                        Jahresurlaub
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-sm font-bold font-mono tabular-nums text-slate-700 dark:text-slate-200">
                          {p.annualLeave} Tage
                        </span>
                        {p.additionalLeave > 0 && (
                          <span
                            className="text-[11px] text-brand-600 dark:text-brand-400 font-semibold font-mono tabular-nums"
                            title={`${p.additionalLeave} Tage Zusatzurlaub`}
                          >
                            (+{p.additionalLeave} Zusatz)
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
                        Start-Resturlaub ({p.startYear})
                      </span>
                      <div className="flex items-baseline gap-1 mt-0.5 flex-wrap">
                        <span className="text-sm font-bold font-mono tabular-nums text-slate-700 dark:text-slate-200">
                          {p.remainingLeave} Tage
                        </span>
                        {p.remainingLeave > 0 && (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            (bis {p.remainingLeaveExpiryDate?.split("-").reverse().join(".") || "31.03."})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Working Days Chips Footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    Arbeitstage:
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                      const isActive = workingDayNumbers.includes(dayNum)
                      return (
                        <span
                          key={dayNum}
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold ${
                            isActive
                              ? "bg-brand-500/15 text-brand-700 dark:text-brand-400 font-bold"
                              : "text-slate-400 dark:text-slate-600"
                          }`}
                        >
                          {DAY_LABELS[dayNum]}
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* System & Caching Sync Card */}
      <div className="bg-white dark:bg-[#161f28]/70 border border-slate-200 dark:border-white/10 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mt-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-lg shrink-0 mt-0.5">
            <Database className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
              Feiertage &amp; Ferien Daten-Sync
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
              Lädt die offiziellen gesetzlichen Feiertage und Schulferien für alle zugewiesenen
              Bundesländer herunter und speichert sie lokal in der Datenbank für verzögerungsfreie Ladezeiten.
            </p>
            {syncFeedback && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-2 font-mono">
                <Check className="w-4 h-4" aria-hidden="true" />
                {syncFeedback}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSyncData}
          disabled={isSyncing || profiles.length === 0}
          className="btn-glass w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-bold text-xs sm:text-sm text-slate-700 dark:text-slate-200 disabled:opacity-50 shrink-0 min-h-[44px] sm:min-h-0"
        >
          <RefreshCw className={`w-4 h-4 text-brand-500 ${isSyncing ? "animate-spin" : ""}`} aria-hidden="true" />
          <span>{isSyncing ? "Wird synchronisiert..." : "Jetzt synchronisieren"}</span>
        </button>
      </div>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setProfileToEdit(null)
        }}
        profileToEdit={profileToEdit}
        onSaveSuccess={handleSaveSuccess}
      />

      <ConfirmModal
        isOpen={profileToDelete !== null}
        title="Profil löschen?"
        description={`Möchtest du das Profil "${profileToDelete?.name}" wirklich unwiderruflich löschen? Alle zugehörigen Kalendereinträge werden ebenfalls entfernt.`}
        confirmLabel="Endgültig löschen"
        isPending={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setProfileToDelete(null)}
      />
    </div>
  )
}
