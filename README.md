<p align="center">
  <img src="public/logo.svg" alt="Urlaubsplaner Logo" width="90" height="90" />
</p>

<h1 align="center">sm4sh's Urlaubsplaner</h1>

<p align="center">
  <strong>Der tastaturgesteuerte Urlaubs-, Reisekosten- und Packlisten-Planer für Familien, Paare und Freunde.</strong><br>
  Gebaut mit Next.js 16, React 19, Tailwind CSS v4, Prisma & SQLite / LibSQL.
</p>

<p align="center">
  <a href="https://github.com/sm4sh-it/Urlaubsplaner/releases"><img src="https://img.shields.io/github/v/release/sm4sh-it/Urlaubsplaner?color=0284c7&label=Release" alt="Release"></a>
  <a href="https://ghcr.io/sm4sh-it/urlaubsplaner"><img src="https://img.shields.io/badge/Docker-ghcr.io-blue?logo=docker" alt="Docker"></a>
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React 19">
  <img src="https://img.shields.io/badge/Database-SQLite%20%2F%20LibSQL-4ade80?logo=sqlite" alt="SQLite / LibSQL">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Shield-blue" alt="License: PolyForm Shield 1.0.0"></a>
</p>

> 🌐 **Language Note:** *Why is this project German-only?*  
> Der Urlaubsplaner relies on official APIs for German public holidays (*gesetzliche Feiertage*) and school vacation schedules (*Schulferien*) across all 16 German federal states (*Bundesländer*). Because holiday calculations, leave rules, and data sources are tailored to this ecosystem, both the app and documentation are maintained in German only. *Sorry to everyone in Austria, Switzerland, and international self-hosters: an English release is currently not planned.*

---

## 🌿 Überblick

**sm4sh's Urlaubsplaner** ist eine selbstgehostete Web-App ohne Cloud-Zwang für gemeinsame Jahresplanung, Reisekosten und Packlisten.

Du pflegst Urlaubstage, Abwesenheiten, Reisen, gesetzliche Feiertage und Schulferien aller deutschen Bundesländer in einer gemeinsamen Jahresübersicht. Dazu kommen ein Budget-Modul mit automatischem Saldenausgleich, modulare Packlisten mit Mengenberechnung sowie eine schreibgeschützte REST-API für Home Assistant, Smart Mirrors und Dashboards.

---

## 📸 Screenshots & Showcase

<sub>Klicke auf einen Screenshot für die Vollansicht.</sub>

<table align="center" width="100%">
  <tr>
    <td width="25%" align="center" valign="top">
      <strong>Dashboard (Dark)</strong><br>
      <img src="public/screenshots/01_dashboard_dark.png" alt="Dashboard im Dark Mode" width="100%" />
    </td>
    <td width="25%" align="center" valign="top">
      <strong>Dashboard (Light)</strong><br>
      <img src="public/screenshots/01_dashboard.png" alt="Dashboard im Light Mode" width="100%" />
    </td>
    <td width="25%" align="center" valign="top">
      <strong>Jahreskalender &amp; Legende (Dark)</strong><br>
      <img src="public/screenshots/02b_calendar_legend_dark.png" alt="Jahreskalender mit Legende im Dark Mode" width="100%" />
    </td>
    <td width="25%" align="center" valign="top">
      <strong>Jahreskalender (Light)</strong><br>
      <img src="public/screenshots/02_calendar.png" alt="Jahreskalender im Light Mode" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top">
      <strong>Packlisten-Übersicht</strong><br>
      <img src="public/screenshots/09_packing_overview_dark.png" alt="Packlisten-Übersicht im Dark Mode" width="100%" />
    </td>
    <td width="25%" align="center" valign="top">
      <strong>Packliste &amp; Gruppen</strong><br>
      <img src="public/screenshots/10_packing_detail_dark.png" alt="Packlisten-Detailansicht mit Gruppen und Flug-Warnungen" width="100%" />
    </td>
    <td width="25%" align="center" valign="top">
      <strong>Budget &amp; Belege</strong><br>
      <img src="public/screenshots/04_budget_detail_expenses_dark.png" alt="Budget-Detailansicht mit Belegen" width="100%" />
    </td>
    <td width="25%" align="center" valign="top">
      <strong>Statistiken &amp; Analysen</strong><br>
      <img src="public/screenshots/08_statistics_dark.png" alt="Statistiken und Analysen im Dark Mode" width="100%" />
    </td>
  </tr>
</table>

<details>
  <summary><strong>🖼️ Weitere Ansichten (Budget-Übersicht, Analytics, Saldenausgleich, Vorlagen, Archiv &amp; Hilfe)</strong></summary>
  <br>
  <table align="center" width="100%">
    <tr>
      <td width="33%" align="center" valign="top">
        <strong>Budget-Übersicht</strong><br>
        <img src="public/screenshots/03_budget_overview_dark.png" alt="Budget-Hauptübersicht im Dark Mode" width="100%" />
      </td>
      <td width="33%" align="center" valign="top">
        <strong>Ausgaben-Analytics</strong><br>
        <img src="public/screenshots/05_budget_detail_analytics_dark.png" alt="Ausgaben nach Kategorien" width="100%" />
      </td>
      <td width="33%" align="center" valign="top">
        <strong>Smarter Saldenausgleich</strong><br>
        <img src="public/screenshots/06_budget_detail_settlement_dark.png" alt="Saldenausgleich und Schuldenminimierung" width="100%" />
      </td>
    </tr>
    <tr>
      <td width="33%" align="center" valign="top">
        <strong>Packlisten-Vorlagen &amp; Module</strong><br>
        <img src="public/screenshots/11_packing_templates_dark.png" alt="Vorlagen und Module für Packlisten" width="100%" />
      </td>
      <td width="33%" align="center" valign="top">
        <strong>Reise-Archiv</strong><br>
        <img src="public/screenshots/12_archive_dark.png" alt="Reise-Archiv mit Suche und Filtern" width="100%" />
      </td>
      <td width="33%" align="center" valign="top">
        <strong>Durchsuchbare Hilfe</strong><br>
        <img src="public/screenshots/13_help_dark.png" alt="Durchsuchbare Hilfeseite" width="100%" />
      </td>
    </tr>
  </table>
</details>

---

## ✨ Key Features

### ⚡ Jahreskalender & Tastatursteuerung
- **Vollständige 12-Monats-Ansicht:** Alle Monate gleichzeitig im Blick, mit umschaltbarer Seitenleiste (`Statistik` / `Legende`) und ruhigem Farbsystem im Light und Dark Mode.
- **Direkte Eingabe per Tastenkürzel:** Taste gedrückt halten und auf den Tag klicken:
  - `U` Urlaub, `K` Krankheit, `Ü` Überstunden, `S` Sonderurlaub, `A` Auszeit / Sabbatical, `M` Mobiles Arbeiten, `B` Bildungsurlaub, `D` Dienstreise, `X` Blockiert
  - `Shift` + Taste für halbe Tage (`U/2`, `K/2`, `Ü/2`, `S/2`, `M/2`)
  - **Klick ohne gedrückte Taste** löscht den obersten Eintrag der Zelle (LIFO).
- **Individuelle Arbeitstage & Resturlaub:** Konfigurierbare Wochentage pro Profil (z. B. Teilzeit oder 4-Tage-Woche), Zusatzurlaub, automatischer Resturlaubs-Übertrag mit Verfallsdatum-Warnung (Standard 31.03) und Jahres-Snapshots.
- **Krankheit bricht Urlaub:** Ein Krankheitseintrag (`K` oder `Shift+K`) auf Reisetagen gibt die Urlaubstage automatisch wieder frei und bleibt beim späteren Speichern der Reise geschützt.

### ✈️ Reisen, Randtage & Workation
- **Klare Buchungsstatus:** *Gebucht*, *In Planung*, *Idee* (`U?`, zieht 0 Urlaubstage ab) und *Abgeschlossen* sowie automatische Hervorhebung aktuell laufender Reisen (*Läuft gerade* / *Heute*).
- **Randtage-Management:** Start- und Endtage lassen sich als *Abreise nach Feierabend* oder *Rückreise vor Arbeitsbeginn* (0 Urlaubstage bei realem Reisezeitraum) sowie als halbe Tage (0,5 Tage) markieren.
- **Workation-Option:** Halbtagsreisen lassen sich an regulären Werktagen mit *Mobilem Arbeiten* (`M`) oder *Überstundenabbau* (`Ü`) kombinieren; Wochenenden und Feiertage bleiben frei.
- **ICS-Export & Archiv:** 1-Klick-Export einzelner Reisen als `.ics`-Datei (RFC 5545 für Apple Kalender, Google Kalender und Outlook) sowie automatisches **Reise-Archiv** (`/archive`) mit Volltextsuche und Filtern.

### 🎒 Modulare Packlisten (`/packing`)
- **9 editierbare Standard-Module & eigene Vorlagen:** `Basis`, `Strand & Baden`, `Wandern & Outdoor`, `Städtetrip`, `Camping & Vanlife`, `Ski & Wintersport`, `Wellness`, `Auto & Roadtrip` und `Workation & Mobiles Arbeiten` sowie eigene Module per Mehrfachauswahl kombinieren (inklusive *Auf Standard zurücksetzen*).
- **Smart-Quantity-Berechnung:** Mengen für Wäsche und Oberteile richten sich nach den effektiven Reisetagen (inkl. Randtage) und pro Profil einstellbaren Puffern.
- **Gruppen, Gäste & Einkaufsliste:** Gemeinsame Gegenstände per *Übernehmen* zuweisen oder über *Unzugewiesen* filtern, gerätelokaler Personen-Umschalter, externe Gäste und integrierte Einkaufsliste (*Noch besorgen*).
- **Flug-Warnungen & Export:** Automatische Hinweise bei Akkus/Powerbanks im Koffer, Flüssigkeiten im Handgepäck oder verbotenen Gegenständen; kompaktes Icon-System auf Mobilgeräten, Rückreise-Reset, Duplizieren, WhatsApp-Export, Mehrseiten-Druckansicht und direkte Verknüpfung zu Reise und Budget.

### 💰 Reisekosten- & Budgetverwaltung (`/budget`)
- **Budgets & flexible Splits:** Reisebudgets mit Live-Fortschritt, gleichmäßiger oder centgenauer Aufteilung und Unterstützung für externe Gäste.
- **Kategorie „Ausgleich“ & Schuldenminimierung:** Schuldentransfers gleichen Teilnehmer-Salden aus, ohne die Reisekosten zu verfälschen. Greedy Debt Minimization berechnet die geringste Zahl an Ausgleichszahlungen (*„Wer schuldet wem wie viel?“*) samt WhatsApp-Export.
- **CSV-Export & Reise-Sync:** Excel- und Numbers-kompatibler CSV-Export (UTF-8 BOM, Semikolon, deutsche Dezimalzahlen, inkl. aktiver Filter) sowie manueller Sync von Budget und Kosten zurück in die verknüpfte Reise.

### 📊 Statistiken, Feiertage & Hilfe (`/statistics`, `/help`)
- **Auswertungen:** Urlaubs-Burndown, Feiertags-Effizienz-Multiplikator (`F/U`), genutzte Brückentage, Krankheits-Radar nach Wochentag, Kosten-vs.-Reisedauer-Analyse und Dual-Donut-Jahresvergleiche.
- **Bundesländer-Sync & `AlleFerien`:** Automatischer Abruf gesetzlicher Feiertage und Schulferien aller 16 Bundesländer samt virtuellem, schreibgeschütztem `AlleFerien`-Overlay.
- **Durchsuchbare Hilfeseite (`/help`):** Erklärt Einrichtung, Profileinstellungen, Tastaturkürzel, Packlisten-Symbole, Sonderfälle und API-Parameter direkt in der App.

---

## 🚀 Quick Start (Docker Compose)

Der Urlaubsplaner läuft als vorkonfiguriertes Docker-Image auf Home-Servern und NAS-Systemen (z. B. Synology, Unraid, TrueNAS, Proxmox).

Erstelle eine `docker-compose.yml`:

```yaml
services:
  urlaubsplaner:
    image: ghcr.io/sm4sh-it/urlaubsplaner:latest
    container_name: sm4sh-urlaubsplaner
    restart: always
    ports:
      - "8666:8666"
    volumes:
      # Datenbank-Verzeichnis persistent sichern
      - urlaubsplaner_data:/app/data
    environment:
      # Passwortschutz aktivieren (true) oder deaktivieren (false)
      - AUTH_ENABLED=true
      # Pflichtpasswort, wenn AUTH_ENABLED=true (leer = Zugriff komplett gesperrt)
      - APP_PASSWORD=sm4sh
      # Optional: Zeitzone für API-Countdowns (Standard: Europe/Berlin)
      # - TZ=Europe/Berlin
      # Optional: API-Schlüssel für GET /api/v1/summary
      # - API_KEY=dein-langer-zufaelliger-api-key
      # Optional: Nur setzen, falls ein Browser-Widget direkt auf die API zugreift
      # - API_CORS_ORIGIN=http://localhost:8080

volumes:
  urlaubsplaner_data:
```

Starte den Container:
```bash
docker compose up -d
```

Danach ist die App unter `http://<deine-server-ip>:8666` erreichbar.

---

## 🏡 Home Assistant & Externe API

Für Home Assistant, Homepage-Dashboards, Smart Mirrors oder eigene Widgets stellt der Urlaubsplaner einen schreibgeschützten JSON-Endpunkt bereit:

```http
GET /api/v1/summary
```

### Authentifizierung
- Setze `API_KEY` als Umgebungsvariable und übergebe den Schlüssel über `Authorization: Bearer <API_KEY>` oder `X-API-Key: <API_KEY>`.
- Bleibt `API_KEY` leer und `AUTH_ENABLED=true`, liefert der Endpunkt sicherheitshalber `HTTP 503` (deaktiviert).

### Antwort & Parameter
- **Standardantwort (datenschutzfreundlich):** Urlaubsstatus, nächster Urlaubstag (`next_vacation_day_*`, kombiniert aus Kalender und Reisen), aktuelle und nächste Reise (`next_trip_*`), Resturlaub, Verfallswarnung, nächster Feiertag sowie Effizienzkennzahlen pro Profil (`profiles`, `by_profile`).
- **Optionale Blöcke (`?include=`):** Kommagetrennte Liste aus `trips`, `vacations`, `stats`, `sick`, `costs` und `packing` (inkl. `next_packing_list`, `purchase_items` und persönlichem Packfortschritt `my_*` pro Profil).
- **Filter:** `?profile=<slug>` (Slug, ID oder Name), `?year=<YYYY>`, `?limit=1..20`, `?statuses=...`, `?types=...` und `?expiryWarningDays=0..365`.
- **Umgebungsvariablen:** `TZ` (Standard `Europe/Berlin`) für tagesgenaue Countdowns sowie optional `API_CORS_ORIGIN` für direkte Browser-Zugriffe.
- **Vollständige Referenz:** Alle Feldnamen, Typen, Profil-Slug-Regeln, Statuscodes sowie Vorlagen für Homepage und Home Assistant findest du in [docs/API.md](docs/API.md).

Beispielaufruf:
```bash
curl -H "Authorization: Bearer dein-api-key" \
  "http://<deine-server-ip>:8666/api/v1/summary?include=trips,packing&limit=3"
```

---

## 🔒 Sicherheit & Self-Hosting Architektur

### Zugriffskontrolle
- **Open LAN Mode (`AUTH_ENABLED=false`):** Ohne Login im abgeschotteten Heimnetzwerk (LAN/VPN) oder hinter einem Reverse-Proxy mit eigenem Identity-Provider (z. B. Traefik mit Authentik/Authelia).
- **Protected Mode (`AUTH_ENABLED=true`):** Passwortschutz über `APP_PASSWORD` mit 30-Tage-Session-Cookie (`HttpOnly`, `SameSite=Lax`, nutzbar per HTTP im LAN und HTTPS hinter einem Proxy). Bei leerem oder nur aus Leerzeichen bestehendem `APP_PASSWORD` sperrt die App den Zugriff direkt (Fail-Closed).

### API- & Anwendungssicherheit
- **API-Schlüsselprüfung:** Vergleicht `API_KEY` in konstanter Zeit (`timingSafeEqual` auf SHA-256-Hashes) und setzt `Cache-Control: no-store`.
- **HTTP-Sicherheitsheader:** Setzt `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` und `Referrer-Policy: strict-origin-when-cross-origin`.
- **Datenintegrität:** Validiert Server Actions mit Zod, speichert Kalenderdaten als statische ISO-8601-Strings (`YYYY-MM-DD`) ohne Zeitzonen-Verschiebungen und trennt das virtuelle Profil `ALLE_FERIEN` strikt von Datenbank-Schreibzugriffen.
- **Local-First & Container-Härtung:** Die SQLite-Datenbank (`/app/data/dev.db`) bleibt lokal auf dem eigenen Host und die lokal gebundelte Schriftart (`Inter`) lädt vollständig ohne externe Font-Anfragen. Der Docker-Container läuft als unprivilegierter Nutzer (`nextjs`) und bringt die fest gepinnte Prisma-CLI (`7.10.1`) für einen offline-fähigen Start mit.

---

## 🤖 Entwicklung mit Gemini & Qualitätssicherung

Der Urlaubsplaner entsteht im Pair-Programming mit Google Gemini (über die Antigravity CLI) auf Basis von Next.js 16 und React 19.

- **Automatisierte CI-Checks (`.github/workflows/ci.yml`):** Jeder Push und Pull Request auf `main` prüft TypeScript (`tsc --noEmit`), Reise- und Packlisten-Logik (`npm run test:trips`, `npm run test:packing`), den Next.js-Produktionsbuild sowie den Docker-Build.
- **Abhängigkeits- & Image-Updates:** Dependabot überwacht Paket-Updates; Releases veröffentlichen das Docker-Image automatisiert über GitHub Actions in der GitHub Container Registry (`ghcr.io/sm4sh-it/urlaubsplaner`).

---

## 🛠️ Lokale Entwicklung

```bash
# 1. Repository klonen
git clone https://github.com/sm4sh-it/Urlaubsplaner.git
cd Urlaubsplaner

# 2. Umgebungsvariablen vorbereiten
cp .env.sample .env

# 3. Abhängigkeiten installieren
npm install

# 4. Prisma Client generieren & lokale SQLite-Datenbank anlegen
npx prisma generate
npx prisma db push

# 5. Optional: Demodaten (Profile, Reisen, Budgets, Packlisten) einspielen
npm run seed

# 6. Checks ausführen
npm run test:trips && npm run test:packing

# 7. Entwicklungsserver starten
npm run dev
```

Lokal erreichst du die App unter `http://localhost:3000` (der Docker-Container nutzt Port `8666`).

---

## 🙏 Danksagung & Datenquellen

- **[ferien-api.de](https://ferien-api.de/)** – Schulferien der deutschen Bundesländer
- **[feiertage-api.de](https://feiertage-api.de/)** – Gesetzliche Feiertage aller Bundesländer
- **[sl-urlaubsplaner.de](https://www.sl-urlaubsplaner.de/)** – Ursprüngliche Inspiration zu diesem Projekt

---

## 📄 Lizenz

Dieses Projekt steht unter der **[PolyForm Shield License 1.0.0](LICENSE)** (`PolyForm-Shield-1.0.0`).

- ✅ **Erlaubt:** Kostenlose private und interne geschäftliche Nutzung (z. B. Self-Hosting für Familie, Freunde oder das eigene Team), Modifikation und Weitergabe unter Beibehaltung der Lizenz- und Urheberrechtshinweise.
- ❌ **Untersagt:** Anbieten konkurrierender Produkte oder Dienste auf Basis dieser Software (z. B. Weiterverkauf, Rebranding oder gehostetes SaaS als Ersatz für den Urlaubsplaner).
