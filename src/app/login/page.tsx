"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { authenticate } from "@/app/actions"
import { CalendarDays, Lock } from "lucide-react"

export default function LoginPage() {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await authenticate(password)
      if (res.success) {
        router.push("/")
        router.refresh()
      } else {
        setError(res.error || "Login fehlgeschlagen")
      }
    } catch (err) {
      setError("Ein unerwarteter Fehler ist aufgetreten.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100dvh-8rem)] p-4 sm:p-6">
      <div className="bg-white dark:bg-[#161f28]/70 rounded-xl shadow-xl border border-slate-200 dark:border-white/10 p-5 sm:p-8 w-full max-w-md">
        
        <div className="flex flex-col items-center mb-6 sm:mb-8">
          <div className="mb-3 sm:mb-4">
            <img src="/logo.svg" alt="sm4sh's Urlaubsplaner Logo" className="w-14 h-14 sm:w-16 sm:h-16 object-contain" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 flex items-center justify-center gap-2 mb-1 text-center">
            sm4sh's Urlaubsplaner
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-center text-xs sm:text-sm">
            Bitte gib das Passwort ein, um den Urlaubsplaner zu öffnen.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Passwort
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 dark:text-slate-400">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 h-12 rounded-lg border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#070c12]/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-medium text-base"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 text-sm rounded-xl border border-rose-200 dark:border-rose-900/50">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 bg-brand-600 hover:bg-brand-700 text-white font-bold text-base rounded-lg transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
          >
            {loading ? "Wird geprüft..." : "Entsperren"}
          </button>
        </form>

      </div>
    </div>
  )
}
