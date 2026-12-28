"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { 
  CalendarDays, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  LogOut, 
  HelpCircle, 
  Menu, 
  X, 
  Users, 
  Check, 
  BookHeart,
  Info,
  Sun,
  Moon
} from "lucide-react"
import { ThemeToggle } from "./ThemeToggle"
import ProfileSelector from "./ProfileSelector"
import { useStore } from "@/store/useStore"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { logout } from "@/app/actions"
import packageJson from "../../package.json"

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  
  const selectedYear = useStore((state) => state.selectedYear)
  const setSelectedYear = useStore((state) => state.setSelectedYear)
  const profiles = useStore((state) => state.profiles) || []
  const activeProfileIds = useStore((state) => state.activeProfileIds) || []
  const toggleActiveProfile = useStore((state) => state.toggleActiveProfile)
  const pathname = usePathname()
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  const isLogin = pathname === '/login'

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false)
      }
    }
    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isMobileMenuOpen])

  return (
    <header className="sticky top-0 z-50 w-full h-16 flex items-center justify-between px-4 md:px-6 border-b border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#050a0f]/60 backdrop-blur-md shadow-sm shrink-0">
      {/* Left Area: Mobile Menu Toggle & Logo */}
      <div className="flex items-center gap-2 shrink-0">
        {!isLogin && (
          <button 
            type="button"
            className="md:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 hover:scale-105 active:scale-95 transition-all cursor-pointer rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Menü öffnen"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        )}
        <Link href="/" className="flex items-center gap-2.5 font-bold text-lg md:text-xl tracking-tight shrink-0">
          <img src="/logo.svg" alt="Logo" className="h-8.5 w-8.5 md:h-9 md:w-9 object-contain" />
          <span className="hidden sm:inline-block font-bold">
            <span className="text-brand-600 dark:text-brand-500">sm4sh's</span>{" "}
            <span className="text-slate-700 dark:text-slate-200">Urlaubsplaner</span>
          </span>
        </Link>
      </div>

      {/* Center Area: Desktop Main Nav Links */}
      {!isLogin && (
        <div className="hidden md:flex items-center gap-5 xl:gap-8 h-16 shrink-0">
          <Link 
            href="/" 
            className={`relative h-16 flex items-center text-sm font-semibold transition-colors ${
              pathname === '/' 
                ? 'text-slate-700 dark:text-slate-200 font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-brand-500 after:rounded-full' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Home
          </Link>
          <Link 
            href="/calendar" 
            className={`relative h-16 flex items-center text-sm font-semibold transition-colors ${
              pathname.startsWith('/calendar') 
                ? 'text-slate-700 dark:text-slate-200 font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-brand-500 after:rounded-full' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Kalenderansicht
          </Link>
          <Link 
            href="/budget" 
            className={`relative h-16 flex items-center text-sm font-semibold transition-colors ${
              pathname.startsWith('/budget') 
                ? 'text-slate-700 dark:text-slate-200 font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-brand-500 after:rounded-full' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Budget
          </Link>
          <Link 
            href="/packing" 
            className={`relative h-16 flex items-center text-sm font-semibold transition-colors ${
              pathname.startsWith('/packing') 
                ? 'text-slate-700 dark:text-slate-200 font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-brand-500 after:rounded-full' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Packlisten
          </Link>
          <Link 
            href="/statistics" 
            className={`relative h-16 flex items-center text-sm font-semibold transition-colors ${
              pathname.startsWith('/statistics') 
                ? 'text-slate-700 dark:text-slate-200 font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-brand-500 after:rounded-full' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Statistiken
          </Link>
        </div>
      )}

      {/* Right Area: Controls & Action Icons */}
      <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
        {!isLogin && (
          <>
            {/* Year Selector */}
            <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-mono text-sm">
              <button 
                type="button"
                onClick={() => {
                  if (selectedYear > 2022) setSelectedYear(selectedYear - 1)
                }}
                disabled={selectedYear <= 2022}
                className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center disabled:opacity-30 disabled:hover:scale-100 disabled:cursor-not-allowed"
                aria-label="Vorheriges Jahr"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="font-bold tabular-nums px-1 py-0.5 text-base">{selectedYear}</span>
              <button 
                type="button"
                onClick={() => {
                  const currentYear = new Date().getFullYear()
                  if (selectedYear < currentYear + 4) setSelectedYear(selectedYear + 1)
                }}
                disabled={selectedYear >= new Date().getFullYear() + 4}
                className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center disabled:opacity-30 disabled:hover:scale-100 disabled:cursor-not-allowed"
                aria-label="Nächstes Jahr"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800 mx-0.5 hidden sm:block" />

            {/* Profile Selector */}
            <div className="hidden sm:block">
              <ProfileSelector />
            </div>

            <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800 mx-0.5 hidden sm:block" />
          </>
        )}

        {/* Action Icons Group (Theme, Archive, Help, Settings, Logout) */}
        <div className="hidden sm:flex items-center gap-1.5">
          <ThemeToggle />

          {!isLogin && (
            <>
              {/* Reise-Archiv Icon Link */}
              <Link
                href="/archive"
                className={`p-1.5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center ${
                  pathname.startsWith('/archive')
                    ? 'text-brand-600 dark:text-brand-400 scale-105'
                    : 'text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400'
                }`}
                title="Reise-Archiv"
                aria-label="Reise-Archiv anzeigen"
              >
                <BookHeart className="h-5 w-5" aria-hidden="true" />
              </Link>

              {/* Help Link */}
              <Link
                href="/help"
                className={`p-1.5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center ${
                  pathname.startsWith('/help')
                    ? 'text-brand-600 dark:text-brand-400 scale-105'
                    : 'text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400'
                }`}
                title="Hilfe & Anleitung"
                aria-label="Hilfe & Anleitung"
                aria-current={pathname.startsWith('/help') ? 'page' : undefined}
              >
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </Link>

              {/* Settings Link */}
              <Link
                href="/settings"
                className={`p-1.5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center ${
                  pathname === '/settings'
                    ? 'text-brand-600 dark:text-brand-400 scale-105'
                    : 'text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400'
                }`}
                title="Einstellungen"
                aria-label="Einstellungen"
              >
                <Settings className="h-5 w-5" aria-hidden="true" />
              </Link>

              {/* Logout Button */}
              <button 
                type="button"
                onClick={handleLogout} 
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center" 
                title="Abmelden"
                aria-label="Abmelden"
              >
                <LogOut className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Menü Drawer */}
      {isMobileMenuOpen && (
        <div 
          ref={mobileMenuRef}
          className="md:hidden absolute top-16 left-0 right-0 bg-white/[0.98] dark:bg-[#0d141d]/[0.98] backdrop-blur-xl border-b border-slate-200 dark:border-white/10 shadow-xl pt-3 pb-[max(1rem,env(safe-area-inset-bottom,0px))] px-4 flex flex-col gap-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain"
        >
          {/* Hauptlinks auf Mobile */}
          <div className="flex flex-col gap-1 py-1">
            <Link 
              href="/" 
              className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/80 ${
                pathname === '/' 
                  ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Home
            </Link>
            <Link 
              href="/calendar" 
              className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/80 ${
                pathname.startsWith('/calendar') 
                  ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Kalenderansicht
            </Link>
            <Link 
              href="/budget" 
              className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/80 ${
                pathname.startsWith('/budget') 
                  ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Budget
            </Link>
            <Link 
              href="/packing" 
              className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/80 ${
                pathname.startsWith('/packing') 
                  ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Packlisten
            </Link>
            <Link 
              href="/statistics" 
              className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/80 ${
                pathname.startsWith('/statistics') 
                  ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Statistiken
            </Link>
            <Link 
              href="/archive" 
              className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800/80 ${
                pathname.startsWith('/archive') 
                  ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Archiv
            </Link>
          </div>
          
          <div className="h-px bg-slate-200/80 dark:bg-slate-800/80 my-1" />

          {/* Profil-Auswahl auf Mobile (Kompakt & Scrollbar) */}
          {profiles.length > 0 && (
            <div className="flex flex-col gap-1 py-1">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-3 py-1">
                <Users className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                <span>Profile ({activeProfileIds.length}/{profiles.length} aktiv)</span>
              </div>
              <div className="max-h-36 overflow-y-auto custom-scrollbar flex flex-col gap-0.5 pr-1">
                {profiles.map(profile => {
                  const isActive = activeProfileIds.includes(profile.id)
                  return (
                    <button
                      type="button"
                      key={profile.id}
                      onClick={() => toggleActiveProfile(profile.id)}
                      className={`flex items-center justify-between px-3 py-2 min-h-[44px] rounded-lg text-sm transition-colors cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/80 ${
                        isActive 
                          ? 'text-slate-700 dark:text-slate-200 font-bold bg-slate-50 dark:bg-slate-800/40' 
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: profile.color }} />
                        <span>{profile.name}</span>
                      </div>
                      {isActive && <Check className="h-4 w-4 text-brand-500 font-bold" aria-hidden="true" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="h-px bg-slate-200/80 dark:bg-slate-800/80 my-1" />
          
          {/* Design-Modus Umschalter (2-Wege Segmented Control, 12 - 4 = 8 px) */}
          <div className="px-3 py-1.5 flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Design
            </span>
            <div
              role="group"
              aria-label="Design-Modus wählen"
              className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200/80 dark:border-white/10"
            >
              <button
                type="button"
                aria-pressed={!isDark}
                onClick={() => setTheme("light")}
                className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[36px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  !isDark
                    ? "bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <Sun className={`h-3.5 w-3.5 shrink-0 ${!isDark ? "text-amber-500" : ""}`} aria-hidden="true" />
                <span>Hell</span>
              </button>
              <button
                type="button"
                aria-pressed={isDark}
                onClick={() => setTheme("dark")}
                className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[36px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isDark
                    ? "bg-white dark:bg-[#0d141d] text-slate-800 dark:text-slate-100 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <Moon className={`h-3.5 w-3.5 shrink-0 ${isDark ? "text-brand-400" : ""}`} aria-hidden="true" />
                <span>Dunkel</span>
              </button>
            </div>
          </div>

          {/* Einstellungen */}
          <Link 
            href="/settings"
            aria-current={pathname === '/settings' ? 'page' : undefined}
            className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors ${
              pathname === '/settings'
                ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5'
                : 'font-medium text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400'
            }`}
          >
            <Settings className={`h-4.5 w-4.5 shrink-0 ${pathname === '/settings' ? '' : 'text-slate-500 dark:text-slate-400'}`} aria-hidden="true" />
            <span>Einstellungen</span>
          </Link>

          {/* Über das Projekt / About */}
          <Link 
            href="/about"
            aria-current={pathname.startsWith('/about') ? 'page' : undefined}
            className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors ${
              pathname.startsWith('/about')
                ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5'
                : 'font-medium text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400'
            }`}
          >
            <Info className={`h-4.5 w-4.5 shrink-0 ${pathname.startsWith('/about') ? '' : 'text-slate-500 dark:text-slate-400'}`} aria-hidden="true" />
            <span>Über das Projekt &amp; Changelog</span>
          </Link>

          {/* Hilfe */}
          <Link 
            href="/help"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-current={pathname.startsWith('/help') ? 'page' : undefined}
            className={`px-3 py-2.5 min-h-[44px] rounded-lg text-sm flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors ${
              pathname.startsWith('/help')
                ? 'text-brand-600 dark:text-brand-400 font-bold border-l-2 border-brand-500 pl-3 bg-brand-500/5'
                : 'font-medium text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400'
            }`}
          >
            <HelpCircle className={`h-4.5 w-4.5 shrink-0 ${pathname.startsWith('/help') ? '' : 'text-slate-500 dark:text-slate-400'}`} aria-hidden="true" />
            <span>Hilfe &amp; Anleitung</span>
          </Link>

          {/* Abmelden */}
          <button 
            type="button"
            onClick={handleLogout}
            className="px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-rose-600 dark:text-rose-400 flex items-center gap-3 text-left w-full hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <span>Abmelden</span>
          </button>

          {/* Mobile Drawer Footer (Version & Copyright) */}
          <div className="mt-2 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-2 pb-1">
            <div>
              by <a href="https://sm4sh.it" target="_blank" rel="noopener noreferrer" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">sm4sh.it</a>
            </div>
            <div className="font-mono font-medium">
              <span>v{packageJson.version}</span>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
