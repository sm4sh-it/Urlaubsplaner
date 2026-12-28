"use client"

import React, { useEffect, useId } from "react"
import { X, AlertTriangle } from "lucide-react"

export interface ConfirmModalProps {
  isOpen: boolean
  title: string
  description: string
  confirmLabel: string
  danger?: boolean
  isPending?: boolean
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel,
  danger = true,
  isPending = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const titleId = useId()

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

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center modal-backdrop bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#0d141d] border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-5 border-b border-slate-100 dark:border-white/10 shrink-0">
          <h2
            id={titleId}
            className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 min-w-0"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dialog schließen"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:px-6 sm:py-5 flex items-start gap-3">
          {danger && (
            <AlertTriangle
              className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          )}
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-0 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className={`px-4 sm:px-5 py-2 min-h-[40px] sm:min-h-0 rounded-lg font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
              danger
                ? "bg-rose-50 dark:bg-rose-500/15 border border-rose-600/30 dark:border-rose-400/35 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/25"
                : "btn-primary-tinted"
            }`}
          >
            {isPending ? "Bitte warten..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
