"use client"

import * as React from "react"
import { useStore } from "@/store/useStore"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export default function DashboardLayout({
  calendar,
  sidebar
}: {
  calendar: React.ReactNode
  sidebar: React.ReactNode
}) {
  const isSidebarOpen = useStore(state => state.isSidebarOpen)

  React.useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 1280) {
        useStore.setState({ isSidebarOpen: false })
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="flex flex-1 h-full relative overflow-hidden p-3 sm:p-4 pt-3 sm:pt-4">
      {/* Calendar View Area */}
      <div className={cn(
        "flex-1 flex min-w-0 transition-all duration-300 ease-in-out relative",
        isSidebarOpen ? "mr-2 md:mr-4" : "mr-0"
      )}>
        {calendar}
      </div>
      
      {/* Sidebar Container */}
      <div 
        className={cn(
          "flex flex-col transition-all duration-300 ease-in-out shrink-0 z-30 h-full",
          isSidebarOpen ? "w-72 sm:w-80 opacity-100 translate-x-0" : "w-0 opacity-0 translate-x-12 pointer-events-none"
        )}
      >
        <div className="w-72 sm:w-80 h-full flex flex-col min-h-0">
          {sidebar}
        </div>
      </div>
    </div>
  )
}

