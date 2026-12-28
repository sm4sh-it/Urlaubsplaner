import type { Metadata } from "next"
import localFont from "next/font/local"
import "./globals.css"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import { ThemeProvider } from "@/components/ThemeProvider"
import ToastContainer from "@/components/ui/ToastContainer"

// Zentrale App-Schrift (100 % lokal & offline). Zum Wechseln nur Datei + src-Pfad tauschen.
const appFont = localFont({
  src: "./fonts/InterVariable.woff2",
  variable: "--font-app",
  display: "swap",
  weight: "100 900",
  style: "normal",
})

export const metadata: Metadata = {
  title: "sm4sh's Urlaubsplaner",
  description: "Jahresübersicht und Urlaubsplanung für die ganze Familie",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // suppressHydrationWarning is needed for next-themes
    <html lang="de-DE" suppressHydrationWarning className={`${appFont.variable} h-screen h-[100dvh] overflow-hidden`}>
      <body suppressHydrationWarning className="font-sans antialiased flex flex-col h-full h-[100dvh] transition-colors">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Navbar />
          <main className="flex-1 overflow-hidden flex flex-col min-h-0">
            {children}
          </main>
          <Footer />
          <ToastContainer />
        </ThemeProvider>
      </body>
    </html>
  )
}
