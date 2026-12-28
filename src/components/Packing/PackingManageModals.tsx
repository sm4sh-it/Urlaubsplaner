"use client"

import React, { useState, useEffect, useId } from "react"
import { X, Save, Plus, Trash2, UserPlus } from "lucide-react"
import { PackingParticipant, Profile } from "@/types"
import Avatar from "@/components/ui/Avatar"
import {
  addPackingParticipant,
  deletePackingParticipant,
  addPackingCategory,
  savePackingListAsTemplate,
} from "@/app/actions/packingActions"
import { useStore } from "@/store/useStore"

const GUEST_COLORS = ["#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6", "#06b6d4", "#f97316"]

function useEscapeClose(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener("keydown", onKeyDown, true)
    return () => window.removeEventListener("keydown", onKeyDown, true)
  }, [isOpen, onClose])
}

interface ManageParticipantsModalProps {
  isOpen: boolean
  onClose: () => void
  packingListId: string
  participants: PackingParticipant[]
  allProfiles: Profile[]
  onParticipantsChange: (next: PackingParticipant[]) => void
}

export function ManageParticipantsModal({
  isOpen,
  onClose,
  packingListId,
  participants,
  allProfiles,
  onParticipantsChange,
}: ManageParticipantsModalProps) {
  useEscapeClose(isOpen, onClose)
  const titleId = useId()
  const [guestName, setGuestName] = useState("")
  const [isBusy, setIsBusy] = useState(false)

  if (!isOpen) return null

  const existingProfileIds = new Set(
    participants.map((p) => p.profileId).filter(Boolean)
  )
  const availableProfiles = allProfiles.filter(
    (p) => p.id !== "ALLE_FERIEN" && !existingProfileIds.has(p.id)
  )

  const handleAddProfile = async (profile: Profile) => {
    setIsBusy(true)
    const res = await addPackingParticipant(packingListId, {
      profileId: profile.id,
      name: profile.name,
      color: profile.color,
    })
    setIsBusy(false)

    if (res.success && res.data) {
      onParticipantsChange([...participants, res.data as PackingParticipant])
      useStore.getState().addToast({
        type: "success",
        title: "Teilnehmer hinzugefügt",
        description: `${profile.name} wurde zur Packliste ergänzt.`,
      })
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler",
        description: res.error || "Teilnehmer konnte nicht hinzugefügt werden.",
      })
    }
  }

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = guestName.trim()
    if (!trimmed) return

    const color = GUEST_COLORS[participants.length % GUEST_COLORS.length]
    setIsBusy(true)
    const res = await addPackingParticipant(packingListId, {
      profileId: null,
      name: trimmed,
      color,
    })
    setIsBusy(false)

    if (res.success && res.data) {
      onParticipantsChange([...participants, res.data as PackingParticipant])
      setGuestName("")
      useStore.getState().addToast({
        type: "success",
        title: "Gast hinzugefügt",
        description: `${trimmed} wurde zur Packliste ergänzt.`,
      })
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler",
        description: res.error || "Gast konnte nicht hinzugefügt werden.",
      })
    }
  }

  const handleRemove = async (p: PackingParticipant) => {
    setIsBusy(true)
    const res = await deletePackingParticipant(p.id, packingListId)
    setIsBusy(false)

    if (res.success) {
      onParticipantsChange(participants.filter((x) => x.id !== p.id))
      useStore.getState().addToast({
        type: "info",
        title: "Teilnehmer entfernt",
        description: `${p.name} wurde entfernt. Zugewiesene Items sind nun unzugewiesen.`,
      })
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler",
        description: res.error || "Teilnehmer konnte nicht entfernt werden.",
      })
    }
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center modal-backdrop bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#0d141d] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[85dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
          <h2
            id={titleId}
            className="text-lg font-bold text-slate-800 dark:text-slate-100"
          >
            Teilnehmer verwalten
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dialog schließen"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto overscroll-contain custom-scrollbar flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Aktuelle Teilnehmer ({participants.length})
            </span>
            {participants.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Noch keine Teilnehmer zugewiesen.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {participants.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50/80 dark:bg-[#070c12]/60 border border-slate-200/80 dark:border-white/10"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={p.name} color={p.color} size="sm" />
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {p.name}
                      </span>
                      {!p.profileId && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                          Gast
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemove(p)}
                      aria-label={`${p.name} entfernen`}
                      className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {availableProfiles.length > 0 && (
            <div className="flex flex-col gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                App-Profil hinzufügen
              </span>
              <div className="flex flex-wrap gap-2">
                {availableProfiles.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleAddProfile(profile)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-50/80 dark:bg-[#070c12]/60 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-brand-500/50 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Avatar name={profile.name} color={profile.color} size="xs" />
                    <span>{profile.name}</span>
                    <UserPlus className="w-3.5 h-3.5 text-brand-500" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={handleAddGuest}
            className="flex flex-col gap-2 pt-3 border-t border-slate-100 dark:border-white/10"
          >
            <label
              htmlFor="packing-new-guest"
              className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider"
            >
              Externen Gast hinzufügen
            </label>
            <div className="flex items-center gap-2">
              <input
                id="packing-new-guest"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Name des Gasts (z. B. Lukas)"
                className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={isBusy || !guestName.trim()}
                className="px-4 py-2.5 btn-primary-tinted text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Hinzufügen</span>
              </button>
            </div>
          </form>
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 sm:px-5 py-2 min-h-[40px] sm:min-h-0 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg font-medium transition-colors cursor-pointer text-sm whitespace-nowrap"
          >
            Fertig
          </button>
        </div>
      </div>
    </div>
  )
}

interface AddCategoryModalProps {
  isOpen: boolean
  onClose: () => void
  packingListId: string
  onCategoryAdded: (cat: { id: string; packingListId: string; name: string; icon?: string | null; color?: string | null; order: number }) => void
}

export function AddCategoryModal({
  isOpen,
  onClose,
  packingListId,
  onCategoryAdded,
}: AddCategoryModalProps) {
  useEscapeClose(isOpen, onClose)
  const catTitleId = useId()
  const [name, setName] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (isOpen) setName("")
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    setIsSaving(true)
    const res = await addPackingCategory(packingListId, { name: trimmed })
    setIsSaving(false)

    if (res.success && res.data) {
      onCategoryAdded(res.data)
      useStore.getState().addToast({
        type: "success",
        title: "Kategorie angelegt",
        description: `"${trimmed}" wurde hinzugefügt.`,
      })
      onClose()
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler",
        description: res.error || "Kategorie konnte nicht angelegt werden.",
      })
    }
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center modal-backdrop bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={catTitleId}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#0d141d] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
          <h2 id={catTitleId} className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Neue Kategorie
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dialog schließen"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-4 sm:p-6">
            <label
              htmlFor="packing-cat-name"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Name der Kategorie *
            </label>
            <input
              id="packing-cat-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Kamera-Equipment, Baby, Hund"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-0 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg font-medium transition-colors cursor-pointer text-sm whitespace-nowrap"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={isSaving || !name.trim()}
              className="px-4 sm:px-5 py-2 min-h-[40px] sm:min-h-0 btn-primary-tinted font-semibold flex items-center gap-2 text-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isSaving ? "Speichert..." : "Speichern"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

interface SaveTemplateModalProps {
  isOpen: boolean
  onClose: () => void
  packingListId: string
  defaultName: string
  defaultTravelType?: string | null
}

export function SaveTemplateModal({
  isOpen,
  onClose,
  packingListId,
  defaultName,
  defaultTravelType,
}: SaveTemplateModalProps) {
  useEscapeClose(isOpen, onClose)
  const tplTitleId = useId()
  const [name, setName] = useState(defaultName)
  const [description, setDescription] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setName(defaultName)
      setDescription("")
    }
  }, [isOpen, defaultName])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    setIsSaving(true)
    const res = await savePackingListAsTemplate(packingListId, {
      name: trimmed,
      travelType: defaultTravelType || null,
      description: description.trim() || null,
    })
    setIsSaving(false)

    if (res.success) {
      useStore.getState().addToast({
        type: "success",
        title: "Vorlage gespeichert",
        description: `"${trimmed}" steht ab sofort für neue Packlisten bereit.`,
      })
      onClose()
    } else {
      useStore.getState().addToast({
        type: "error",
        title: "Fehler",
        description: res.error || "Vorlage konnte nicht gespeichert werden.",
      })
    }
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center modal-backdrop bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={tplTitleId}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#0d141d] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-100 dark:border-white/10 shrink-0">
          <h2 id={tplTitleId} className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Als eigene Vorlage speichern
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dialog schließen"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-4 sm:p-6 flex flex-col gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Persönliche Gegenstände werden dedupliziert. Unterwäsche, Socken und T-Shirts behalten ihre dynamischen Mengenregeln.
          </p>

          <div>
            <label
              htmlFor="tpl-name"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Vorlagenname *
            </label>
            <input
              id="tpl-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Meine Mallorca-Vorlage"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div>
            <label
              htmlFor="tpl-desc"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Kurzbeschreibung (Optional)
            </label>
            <input
              id="tpl-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="z. B. Bewährte Liste für Sommerreisen"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#070c12]/60 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>
          </div>

          <div className="p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-0 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg font-medium transition-colors cursor-pointer text-sm whitespace-nowrap"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={isSaving || !name.trim()}
              className="px-4 sm:px-5 py-2 min-h-[40px] sm:min-h-0 btn-primary-tinted font-semibold flex items-center gap-2 text-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isSaving ? "Speichert..." : "Vorlage speichern"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
