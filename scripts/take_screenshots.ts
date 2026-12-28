import puppeteer from "puppeteer-core"
import fs from "fs"
import os from "os"
import path from "path"
import { prisma } from "../src/lib/prisma"

type ThemeMode = "light" | "dark"

function resolveBrowserPath(): string {
  const envPath = process.env.BROWSER_PATH?.trim()
  if (envPath && fs.existsSync(envPath)) {
    return envPath
  }

  // Search Playwright Chromium cache on Linux/macOS
  const msPlaywrightDir = path.join(os.homedir(), ".cache", "ms-playwright")
  if (fs.existsSync(msPlaywrightDir)) {
    const entries = fs
      .readdirSync(msPlaywrightDir)
      .filter((name) => name.startsWith("chromium-"))
      .sort()
      .reverse()
    for (const entry of entries) {
      const candidates = [
        path.join(msPlaywrightDir, entry, "chrome-linux64", "chrome"),
        path.join(msPlaywrightDir, entry, "chrome-linux", "chrome"),
      ]
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          return candidate
        }
      }
    }
  }

  const systemCandidates = [
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ]
  for (const candidate of systemCandidates) {
    if (fs.existsSync(candidate)) {
      return candidate
    }
  }

  throw new Error(
    "Kein Chromium/Chrome-Browser gefunden. Setze BROWSER_PATH auf den ausführbaren Browser-Pfad."
  )
}

const APP_URL = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")
const APP_PASSWORD = process.env.APP_PASSWORD || "sm4sh"
const OUTPUT_DIR = path.resolve(
  process.cwd(),
  process.env.SCREENSHOT_OUT_DIR || "_Work/screenshots"
)

async function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

interface CaptureItem {
  name: string
  title: string
  path: string
  themes: ThemeMode[]
  waitSelector?: string
  clickButtonText?: string
  clickButtonTexts?: string[]
  extraWaitMs?: number
}

async function main() {
  await ensureDir(OUTPUT_DIR)
  const browserPath = resolveBrowserPath()
  console.log(`Browser: ${browserPath}`)
  console.log(`App-URL: ${APP_URL}`)
  console.log(`Screenshots werden gespeichert in: ${OUTPUT_DIR}`)

  const romBudget = await prisma.tripBudget.findFirst({
    where: { name: "Städtetrip Rom" },
  })
  const budgetId = romBudget?.id || ""
  if (!budgetId) {
    throw new Error("Demo-Budget 'Städtetrip Rom' nicht gefunden. Bitte zuerst seed_demo_data.ts ausführen.")
  }

  const kretaPacking = await prisma.tripPackingList.findFirst({
    where: { title: "Sommerurlaub Kreta" },
  })
  const packingListId = kretaPacking?.id || ""
  if (!packingListId) {
    throw new Error("Demo-Packliste 'Sommerurlaub Kreta' nicht gefunden. Bitte zuerst seed_demo_data.ts ausführen.")
  }

  console.log(`Gefundenes Budget ID (Rom): ${budgetId}`)
  console.log(`Gefundene Packliste ID (Kreta): ${packingListId}`)

  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    defaultViewport: {
      width: 1920,
      height: 1080,
      deviceScaleFactor: 1,
    },
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--window-size=1920,1080"],
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 })

  console.log("1. Authentifizierung durchführen...")
  await page.goto(`${APP_URL}/login`, { waitUntil: "networkidle2", timeout: 30000 })

  const passwordInput = await page.$("input[type='password']")
  if (passwordInput) {
    await passwordInput.type(APP_PASSWORD)
    const submitBtn = await page.$("button[type='submit']")
    if (submitBtn) {
      await Promise.all([
        page.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }).catch(() => {}),
        submitBtn.click(),
      ])
    }
    await sleep(1200)
  }

  console.log(`URL nach Login: ${page.url()}`)
  if (page.url().includes("/login")) {
    throw new Error("Login fehlgeschlagen: Browser befindet sich noch auf /login.")
  }

  async function applyTheme(theme: ThemeMode) {
    await page.evaluate(async (t) => {
      localStorage.setItem("theme", t)
      if (t === "dark") {
        document.documentElement.classList.add("dark")
        document.documentElement.classList.remove("light")
      } else {
        document.documentElement.classList.remove("dark")
        document.documentElement.classList.add("light")
      }
      document.documentElement.style.colorScheme = t
      if (document.fonts?.ready) {
        await document.fonts.ready
      }
    }, theme)
    await sleep(600)
  }

  const captureList: CaptureItem[] = [
    {
      name: "01_dashboard",
      title: "Dashboard & Jahres-Aktivitätsübersicht",
      path: "/",
      themes: ["light", "dark"],
      waitSelector: "h1",
      extraWaitMs: 600,
    },
    {
      name: "02_calendar",
      title: "Jahreskalender (Light Mode, Statistik-Sidebar)",
      path: "/calendar",
      themes: ["light"],
      waitSelector: "h1",
      extraWaitMs: 700,
    },
    {
      name: "02b_calendar_legend",
      title: "Jahreskalender (Dark Mode, Legende-Sidebar)",
      path: "/calendar",
      themes: ["dark"],
      waitSelector: "h1",
      clickButtonText: "Legende",
      extraWaitMs: 700,
    },
    {
      name: "03_budget_overview",
      title: "Budget- & Reisekosten Hauptübersicht",
      path: "/budget",
      themes: ["dark"],
      waitSelector: "h1",
      extraWaitMs: 600,
    },
    {
      name: "04_budget_detail_expenses",
      title: "Budget Detail - Ausgabenliste",
      path: `/budget/${budgetId}`,
      themes: ["dark"],
      waitSelector: "h1",
      extraWaitMs: 600,
    },
    {
      name: "05_budget_detail_analytics",
      title: "Budget Detail - Kategorien & Analytics",
      path: `/budget/${budgetId}`,
      themes: ["dark"],
      waitSelector: "h1",
      clickButtonText: "Kategorien & Analytics",
      extraWaitMs: 800,
    },
    {
      name: "06_budget_detail_settlement",
      title: "Budget Detail - Abrechnung & Salden",
      path: `/budget/${budgetId}`,
      themes: ["dark"],
      waitSelector: "h1",
      clickButtonText: "Abrechnung & Salden",
      extraWaitMs: 700,
    },
    {
      name: "08_statistics",
      title: "Statistiken & Urlaubsanalyse",
      path: "/statistics",
      themes: ["dark"],
      waitSelector: "h1",
      extraWaitMs: 1800,
    },
    {
      name: "09_packing_overview",
      title: "Packlisten-Übersicht",
      path: "/packing",
      themes: ["dark"],
      waitSelector: "h1",
      extraWaitMs: 600,
    },
    {
      name: "10_packing_detail",
      title: "Packliste Detail - Sommerurlaub Kreta",
      path: `/packing/${packingListId}`,
      themes: ["dark"],
      waitSelector: "h1",
      clickButtonTexts: [
        "Dokumente & Finanzen",
        "Kleidung & Schuhe",
        "Reiseapotheke & Gesundheit",
      ],
      extraWaitMs: 700,
    },
    {
      name: "11_packing_templates",
      title: "Packlisten - Vorlagen & Module",
      path: "/packing",
      themes: ["dark"],
      waitSelector: "h1",
      clickButtonText: "Vorlagen & Module",
      extraWaitMs: 700,
    },
    {
      name: "12_archive",
      title: "Reise-Archiv",
      path: "/archive",
      themes: ["dark"],
      waitSelector: "h1",
      extraWaitMs: 600,
    },
    {
      name: "13_help",
      title: "Durchsuchbare Hilfeseite",
      path: "/help",
      themes: ["dark"],
      waitSelector: "h1",
      extraWaitMs: 600,
    },
  ]

  const onlyRaw = process.env.ONLY_SCREENSHOTS?.trim()
  const onlySet = onlyRaw
    ? new Set(onlyRaw.split(",").map((s) => s.trim()).filter(Boolean))
    : null
  const itemsToCapture = onlySet
    ? captureList.filter((item) => onlySet.has(item.name))
    : captureList

  console.log("\nErfasse Screenshots (1920x1080)...")
  for (const item of itemsToCapture) {
    for (const theme of item.themes) {
      const fileName = theme === "dark" ? `${item.name}_dark.png` : `${item.name}.png`
      try {
        console.log(`  -> ${item.title} (${fileName})...`)
        // Pre-seed theme in localStorage before navigating
        await page.evaluate((t) => {
          localStorage.setItem("theme", t)
        }, theme)
        await page.goto(`${APP_URL}${item.path}`, { waitUntil: "networkidle2", timeout: 30000 })
        if (page.url().includes("/login")) {
          throw new Error(`Unerwarteter Redirect auf /login bei ${item.path}`)
        }
        // Hide Next.js dev indicator overlay so footer stays unobstructed
        await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" })
        if (item.waitSelector) {
          await page.waitForSelector(item.waitSelector, { timeout: 15000 })
        }
        await applyTheme(theme)

        const textsToClick = [
          ...(item.clickButtonText ? [item.clickButtonText] : []),
          ...(item.clickButtonTexts ?? []),
        ]
        for (const text of textsToClick) {
          const clicked = await page.evaluate((t) => {
            const buttons = Array.from(document.querySelectorAll("button"))
            const target = buttons.find(
              (b) => b.textContent && b.textContent.trim().includes(t)
            )
            if (target) {
              ;(target as HTMLElement).click()
              return true
            }
            return false
          }, text)
          if (!clicked) {
            console.warn(`     ! Button '${text}' auf ${item.path} nicht gefunden!`)
          }
          await sleep(300)
        }
        if (textsToClick.length > 0) {
          await sleep(500)
        }

        if (item.extraWaitMs) {
          await sleep(item.extraWaitMs)
        }

        const filePath = path.join(OUTPUT_DIR, fileName)
        await page.screenshot({ path: filePath, fullPage: false })
        console.log(`     ✓ Gespeichert: ${fileName}`)
      } catch (err) {
        console.error(`     ✗ Fehler bei ${fileName}:`, err)
        process.exitCode = 1
      }
    }
  }

  await browser.close()
  await prisma.$disconnect()
  console.log(`\nFertig! Screenshots liegen in ${OUTPUT_DIR}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
