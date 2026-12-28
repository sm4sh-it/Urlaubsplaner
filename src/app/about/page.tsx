import { ExternalLink } from "lucide-react"

export default function AboutPage() {
  return (
    <div className="flex-1 w-full h-full overflow-y-auto custom-scrollbar">
      <main className="max-w-[1600px] w-full mx-auto p-4 sm:p-6 md:p-8 pt-5 sm:pt-6 md:pt-8 pb-24 md:pb-28 flex flex-col gap-6">
        <div className="bg-white dark:bg-[#0d141d]/80 rounded-3xl shadow-sm border border-slate-200 dark:border-white/10 p-6 sm:p-8 md:p-10 space-y-8">
          
          {/* Header */}
          <div className="border-b border-slate-100 dark:border-white/10 pb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100">Über das Projekt</h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">sm4sh's Urlaubsplaner</p>
          </div>

          <div className="max-w-none space-y-6">
            {/* Intro */}
            <div className="space-y-4">
              <p className="text-base md:text-lg leading-relaxed text-slate-800 dark:text-slate-100 font-medium">
                <strong className="text-brand-600 dark:text-brand-400">sm4sh's Urlaubsplaner</strong> wurde entwickelt, damit du deine freie Zeit optimal planen, dein Urlaubsbudget im Blick behalten und deine Packlisten entspannt organisieren kannst – ganz für dich allein oder gemeinsam mit deinen Liebsten.
              </p>
              <p className="text-sm md:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Statt manuellem Rechnen bietet dir die App eine klare Jahresübersicht inklusive smarter Automatisierung bei der Verwaltung deiner Urlaubstage. Damit du das Maximum aus deinen freien Tagen herausholen kannst, hast du Schulferien und gesetzliche Feiertage immer direkt auf dem Schirm. Kombiniert mit dem intuitiven, tastaturgesteuerten Interface wird die Urlaubsplanung so schnell, übersichtlich und völlig stressfrei.
              </p>
            </div>

            {/* Credits Grid */}
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/10">
              <h2 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                Danksagung &amp; Credits
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
                Ein Projekt wie dieses baut auf großartigen Ideen und offenen Datenquellen auf.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-50/80 dark:bg-[#161f28]/70 p-5 rounded-xl border border-slate-200/80 dark:border-white/10 hover:border-brand-500/40 hover:-translate-y-0.5 hover:shadow-md hover:shadow-brand-500/5 transition-all">
                  <a 
                    href="https://www.sl-urlaubsplaner.de/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="font-bold text-slate-800 dark:text-slate-100 text-sm mb-1 inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                  >
                    SL Urlaubsplaner <ExternalLink className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  </a>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Ein großes Dankeschön für die ursprüngliche Inspiration zu diesem Projekt.
                  </p>
                </div>
                <div className="bg-slate-50/80 dark:bg-[#161f28]/70 p-5 rounded-xl border border-slate-200/80 dark:border-white/10 hover:border-brand-500/40 hover:-translate-y-0.5 hover:shadow-md hover:shadow-brand-500/5 transition-all">
                  <a 
                    href="https://ferien-api.de/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="font-bold text-slate-800 dark:text-slate-100 text-sm mb-1 inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                  >
                    ferien-api.de <ExternalLink className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  </a>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Für die zuverlässigen Daten zu Schulferien in ganz Deutschland.
                  </p>
                </div>
                <div className="bg-slate-50/80 dark:bg-[#161f28]/70 p-5 rounded-xl border border-slate-200/80 dark:border-white/10 hover:border-brand-500/40 hover:-translate-y-0.5 hover:shadow-md hover:shadow-brand-500/5 transition-all">
                  <a 
                    href="https://feiertage-api.de/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="font-bold text-slate-800 dark:text-slate-100 text-sm mb-1 inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                  >
                    feiertage-api.de <ExternalLink className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  </a>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Für die gesetzlichen Feiertage aller deutschen Bundesländer.
                  </p>
                </div>
                <div className="bg-slate-50/80 dark:bg-[#161f28]/70 p-5 rounded-xl border border-slate-200/80 dark:border-white/10 hover:border-brand-500/40 hover:-translate-y-0.5 hover:shadow-md hover:shadow-brand-500/5 transition-all">
                  <a 
                    href="https://polyformproject.org/licenses/shield/1.0.0/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="font-bold text-slate-800 dark:text-slate-100 text-sm mb-1 inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                  >
                    Lizenz &amp; Nutzung <ExternalLink className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  </a>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    PolyForm Shield 1.0.0: Frei für private &amp; interne Nutzung, keine Konkurrenzprodukte.
                  </p>
                </div>
              </div>
            </div>

            {/* Changelog Header */}
            <h2 className="mt-10 mb-6 text-xl font-bold border-b border-slate-100 dark:border-white/10 pb-3 text-slate-800 dark:text-slate-100">
              Changelog
            </h2>

            <div className="space-y-8">
              {/* V 2.0.0 */}
              <div className="relative pl-7 border-l-2 border-brand-500">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-brand-500 ring-4 ring-white dark:ring-[#0d141d] shadow-sm shadow-brand-500/50" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 2.0.0</h3>
                  <span className="text-xs px-2.5 py-0.5 bg-brand-500/15 border border-brand-500/20 text-brand-700 dark:text-brand-400 rounded-md font-bold">Aktuell</span>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Modulare Packlisten (<code>/packing</code>):</strong> 9 editierbare Standard-Module und eigene Module im Tab <em>„Vorlagen &amp; Module“</em>, automatische Mengenberechnung anhand der Reisetage und Profil-Puffer, Gruppen-Zuweisung (<em>„Übernehmen“</em> &amp; <em>„Unzugewiesen“</em>), Gäste, Einkaufsliste (<em>„Noch besorgen“</em>), Flug-Warnungen, kompaktes Icon-System für Mobilgeräte, WhatsApp-Export, Druckansicht sowie direkte Verknüpfung mit Reisen und Budgets.</li>
                  <li><strong>Aktiver Reisestatus auf dem Dashboard:</strong> Laufende Urlaube und Reisen werden auf den Reisekacheln jetzt direkt als <em>„Läuft gerade“</em> bzw. <em>„Heute“</em> hervorgehoben statt vorzeitig als vergangen zu erscheinen.</li>
                  <li><strong>Externe Integration API (<code>GET /api/v1/summary</code>):</strong> Schreibgeschützter JSON-Endpunkt für Home Assistant, Dashboards und Widgets (<code>Bearer</code> / <code>X-API-Key</code>) mit datenschutzfreundlicher Standardantwort und optionalen Details per <code>?include=</code> inklusive Packlisten-Fortschritt.</li>
                  <li><strong>Design-Update, Typografie &amp; Mobile-Optimierung:</strong> Aufgeräumtes Design mit einheitlicher Radiusskala, klaren Einzel-Card-Tabellen ohne Doppelkästen, WCAG-AA-Kontrasten, einheitlichen Dropdowns und zentralem Bestätigungs-Modal (<code>ConfirmModal</code>) mit Tastatur- und <code>Escape</code>-Unterstützung. Einheitliche, vollständig lokal eingebundene Schriftart (<code>Inter</code>) für Offline-Betrieb und Datenschutz sowie verbesserte mobile Bedienung mit sauber skalierten Pop-ups, optimierten Buttons und neuem Hell/Dunkel-Umschalter im mobilen Menü.</li>
                  <li><strong>Neue Hilfeseite (<code>/help</code>):</strong> Ersetzt das bisherige Hilfe-Pop-up durch eine eigenständige, durchsuchbare Hilfeseite für Einrichtung, Profileinstellungen, Tastaturkürzel, Packlisten-Symbole und App-Tipps.</li>
                  <li><strong>CI/CD &amp; Dependency-Updates:</strong> GitHub-Actions-Prüfworkflow (<code>.github/workflows/ci.yml</code>), Dependabot-Konfiguration, Sicherheits-Override <code>mysql2@^3.27.0</code> (<code>GHSA-f763-mv98-7rv9</code>) sowie Updates auf <code>next</code> <code>16.5.3</code>, <code>lucide-react</code> <code>1.96.0</code>, <code>zustand</code> <code>5.1.1</code> und <code>@types/react</code> <code>19.3.4</code>.</li>
                  <li><strong>Lizenzumstellung:</strong> Wechsel auf die <strong>PolyForm Shield License 1.0.0</strong> (private und interne geschäftliche Nutzung erlaubt, keine konkurrierenden Produkte oder Dienste).</li>
                </ul>
              </div>

              {/* V 1.9.5 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.9.5</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Security-Fixes (NPM &amp; Dockerfile):</strong> Basisimage auf <code>node:22.24.0-alpine</code> aktualisiert, Prisma (<code>7.10.1</code>, inkl. Runner-CLI) sowie transitive Pakete wie <code>effect</code> (<code>3.22.6</code>), <code>ws</code> (<code>8.23.1</code>), <code>mysql2</code> (<code>3.24.4</code>), <code>deepmerge-ts</code> (<code>8.0.2</code>), <code>cross-spawn</code> (<code>7.1.2</code>) und <code>source-map-js</code> (<code>1.3.0</code>) gepatcht.</li>
                  <li><strong>Framework- &amp; UI-Updates:</strong> <code>next</code> und <code>eslint-config-next</code> auf <code>16.5.1</code>, <code>recharts</code> auf <code>3.11.3</code>, <code>zustand</code> auf <code>5.1.0</code>, <code>tailwindcss</code> auf <code>4.3.5</code>, <code>tailwind-merge</code> auf <code>3.7.3</code> und <code>lucide-react</code> auf <code>1.91.0</code> aktualisiert.</li>
                </ul>
              </div>

              {/* V 1.9.4 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.9.4</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Next.js &amp; React Security-Update:</strong> <code>next</code> und <code>eslint-config-next</code> auf <code>16.4.6</code>, <code>react</code> und <code>react-dom</code> auf <code>19.3.1</code> sowie <code>sharp</code> auf <code>0.35.5</code> aktualisiert (inkl. RSC-Runtime gegen <code>CVE-2026-126187</code> und <code>GHSA-pc58-hwjq-p385</code>).</li>
                  <li><strong>Container-Runtime gehärtet:</strong> Docker-Basisimage auf <code>node:22.23.5-alpine</code> aktualisiert (<code>CVE-2026-111497</code> / Node2Shell sowie Node.js-Sicherheitsupdates vom 11. November 2026).</li>
                  <li><strong>Auth- &amp; Dependency-Härtung:</strong> <code>zod</code> auf <code>4.6.7</code> aktualisiert; Login-Action und Proxy weisen leere <code>APP_PASSWORD</code>-Werte bei aktivem Passwortschutz direkt ab.</li>
                </ul>
              </div>

              {/* V 1.9.3 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.9.3</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Streifenfreies, ruhiges Farbsystem:</strong> Vollständiger Verzicht auf unruhige Schraffuren zugunsten beruhigter, flächiger Glass-Farben ohne Bildschirmflimmern.</li>
                  <li><strong>Harmonisierte Statusfarben &amp; maximale Trennschärfe:</strong>
                    <em> In Planung</em> in warmem Bernstein-Orange (`#f97316` / `#ff9f43`), 
                    <em> Idee</em> in sonnigem Klargelb (`#eab308` / `#facc15`) mit Label <code>U?</code>, 
                    <em> Krank</em> in Signalrot (`#dc2626` / `#ef4444`) sowie 
                    <em> Sonderurlaub (S)</em> in strahlendem Aquamarin (`#00c5d4` Light / `#06b6d4` Dark) – perfekt abgegrenzt von Überstunden (Lila) und Bildungsurlaub (Azur).
                  </li>
                  <li><strong>Kontrastoptimiertes Textlabel &amp; Legenden:</strong> Optimierte Kontraste im Light-Mode (`var(--status-text)`) und synchronisierte Statusfarben über Kalender, Dashboard, Reisekarten und Widgets.</li>
                </ul>
              </div>

              {/* V 1.9.2 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.9.2</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Status-Differenzierung &amp; Legenden-Erweiterung:</strong> Initiale Überarbeitung der visuellen Kennzeichnung von Reise-Status und Erweiterung der Kalender- und Dashboard-Legenden.</li>
                  <li><strong>Farb-Synchronisation:</strong> Angleichung der Status-Indikatoren in Reisekarten (`TripCard`) und Statistik-Widgets.</li>
                </ul>
              </div>

              {/* V 1.9.1 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.9.1</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Harmonisierte Bernsteingold-Farbe (Amber) für „Idee“-Reisen:</strong> Reiseentwürfe im Status <em>„Idee“</em> werden systemweit einheitlich in bernsteinfarbenem Midnight-Glass dargestellt – im Kalender, auf Reisekarten, im Statistik-Donut und in der Jahresübersicht.</li>
                  <li><strong>Volle Dashboard-Heatmap-Parität:</strong> Feierabend-Abreisen (35 % Deckkraft), Workation-Splits (diagonale Zellen) und Krankheitsvorrang werden nun auch in der 53-Wochen-Jahresübersicht auf der Startseite exakt abgebildet.</li>
                  <li><strong>Wochenstart am Montag für Kalender-Dropdowns:</strong> Umstellung auf <code>lang="de-DE"</code> für das gesamte HTML-Dokument und alle Datums-Inputs garantiert den deutschen DIN-1355 / ISO-8601 Standard mit Montag als erstem Wochentag.</li>
                  <li><strong>Klareres Wording &amp; Transparenz:</strong> Umbenennung von <em>„Frei / Normal“</em> in <em>„Reguläre Arbeit“</em> bei Halbtags-Trips mit Bestätigungshinweis für 0.5 Tage Urlaub.</li>
                </ul>
              </div>

              {/* V 1.9.0 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.9.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Dynamische Reisetage &amp; Randtage-Management:</strong> Start- und Endtage können flexibel als <em>„Abreise nach Feierabend (0 Urlaubstage)“</em> oder <em>„Vor Arbeitsbeginn zurück“</em> definiert werden. Der reale Reisezeitraum bleibt für Kalender, ICS-Export und Budget erhalten, verbraucht aber 0 Urlaubstage.</li>
                  <li><strong>Workation-Feature:</strong> Bei Halbtagsreisen kann die verbleibende Arbeitszeit an Werktagen mit <em>„Mobiles Arbeiten (M)“</em> oder <em>„Überstundenabbau (Ü)“</em> belegt werden. Wochenenden und Feiertage bleiben vollkommen arbeitsfrei.</li>
                  <li><strong>Krankheit hat Vorrang vor Urlaub:</strong> Registrierte Krankheitstage während einer Reise stellen Urlaubstage automatisch frei. Zudem schützt der Auto-Cleanup beim Speichern von Reisen bestehende Krankheitstage vor dem Überschreiben.</li>
                  <li><strong>Visuelle Veredelung:</strong> Feierabend-Reisetage werden mit 35 % Deckkraft dezent leer dargestellt; Workation-Tage an Werktagen erscheinen als elegante zweigeteilte Zellen.</li>
                </ul>
              </div>

              {/* V 1.8.9 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.8.9</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>CSV-Export für Reise-Budgets:</strong> Export einzelner Reise-Budgets als Excel- und Numbers-kompatible CSV-Datei (UTF-8 BOM, Semikolon, deutsche Dezimalzahlen) inklusive Belege, Splits, Notizen, Kennzahlen und Saldenausgleich („Wer schuldet wem wie viel?“).</li>
                  <li><strong>Schnellzugriff &amp; Filter-Support:</strong> Download-Aktion im Header der Budget-Detailansicht, im Tab <em>„Ausgaben“</em> (mit automatischer Übernahme aktiver Such- und Kategoriefilter) sowie direkt auf den Reise-Karten der Hauptübersicht.</li>
                </ul>
              </div>

              {/* V 1.8.8 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.8.8</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Docker Container Boot-Loop Bugfix:</strong> Behebung eines schwerwiegenden Startabbruchs (<code>CLI.UNKNOWN_COMMAND</code>), der durch den plötzlichen npm-Release von Prisma 8 RC als <code>latest</code> und das unversionierte <code>npx -y prisma db push</code> ausgelöst wurde.</li>
                  <li><strong>Prisma CLI Version Pinning:</strong> <code>prisma@7.10.0</code> wird nun fest im Docker-Runner-Stage vorinstalliert. Schema-Pushes erfolgen lokal ohne Remote-Downloads, wodurch der Container in Millisekunden startet und 100 % offline-fähig ist.</li>
                </ul>
              </div>

              {/* V 1.8.7 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.8.7</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Next.js Sicherheits- &amp; Performance-Update (16.3.4):</strong> Schließt kritische Sicherheitslücken (Remote Code Execution in der AVIF-Bildverarbeitung; GHSA-2xp9-vwfh-vxw4) und aktualisiert <code>postcss</code> sowie <code>sharp</code>.</li>
                  <li><strong>Core- &amp; Dependency-Upgrades:</strong> Aktualisierung auf React <code>19.3.0</code>, Prisma ORM <code>7.10.0</code> mit LibSQL Driver <code>0.17.4</code> und Tailwind CSS <code>4.3.3</code>.</li>
                  <li><strong>Bibliotheken &amp; Utilities:</strong> Updates für <code>lucide-react</code> (1.44.0), <code>zod</code> (4.6.1), <code>zustand</code> (5.0.15) und <code>recharts</code> (3.10.1).</li>
                  <li><strong>Transitive Sicherheitsfixes:</strong> Bereinigung bekannter Schwachstellen in Sub-Abhängigkeiten wie <code>nanoid</code>, <code>js-yaml</code> und <code>brace-expansion</code>.</li>
                </ul>
              </div>

              {/* V 1.8.6 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.8.6</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Unified Glass Kalender-Seitenleiste:</strong> Statistik und Legende in einer einheitlichen Sidebar mit Segmented Control Switcher (<code>Statistik</code> / <code>Legende</code>), integriertem Schließen-Button, schlankem 1-Spalten-Layout ohne Scrollbalken und schwebendem Öffnen-Button auf Header-Höhe (inkl. Auto-Collapse unter 1280px).</li>
                  <li><strong>RFC 5545 ICS-Kalenderexport:</strong> Direkter 1-Klick-Export von Reisen als <code>.ics</code>-Datei aus dem Bearbeitungs-Modal für Apple Kalender, Google/Android und Outlook.</li>
                  <li><strong>Smarte Reiseverknüpfung im Budget:</strong> Vorgeschaltetes Jahres-Dropdown und chronologisch absteigende Sortierung bei der Reise-Verknüpfung im Budget-Modal.</li>
                  <li><strong>Präzise Heatmap Wochentags-Ausrichtung:</strong> Mathematisch exakt synchronisierte Wochentags-Höhe (<code>Mo</code>, <code>Mi</code>, <code>Fr</code>, <code>So</code>) im 7-Zeilen-Kalendergitter.</li>
                  <li><strong>Feinschliff &amp; Mobile Spacing:</strong> Entfernung störender Konturen bei Mobilem Arbeiten und vergrößerter oberer Freiraum unter der mobilen Navbar.</li>
                </ul>
              </div>

              {/* V 1.8.0 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.8.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Midnight Glass Design System:</strong> Umfassende Modernisierung aller Oberflächen, KPI-Wells und Modals im Midnight-Slate-Look (<code>bg-white dark:bg-[#0d141d]/75 backdrop-blur-xl border border-slate-200 dark:border-white/10</code>) und standardisierte Content-Breite (1600px).</li>
                  <li><strong>Clean Header &amp; Button-Hierarchie:</strong> Bereinigung der Überschriften von vorangestellten Icons (Regel 1.1), Glassmorphism-Buttons (<code>.btn-glass</code>) für Seiten-Aktionen und schlichte Text-Buttons für Modals und Pop-ups.</li>
                  <li><strong>Globales Toast- &amp; Notification-System:</strong> Vollständige Ablösung alter Browser-Dialoge (<code>alert</code>) durch elegante, animierte Toasts mit Erfolgs-, Info- und Fehlerrückmeldungen bei allen Aktionen.</li>
                  <li><strong>Fluide &amp; Responsive Jahres-Aktivitätsübersicht:</strong> 53-Wochen Heatmap skaliert nun stufenlos mit der Content-Breite auf WQHD- und 4K-Monitoren, besitzt pixelgenaue Monatsbeschriftungen, verbesserten Kontrast im Light Mode und optimierten Hover-Freiraum.</li>
                  <li><strong>Statistik &amp; Budget Feinschliff:</strong> Neue thematische Icons (<code>Parasol</code> &amp; <code>Bandage</code>), Disketten-Speichern-Icons in Modals und Korrekturen bei Währungssymbolen.</li>
                </ul>
              </div>

              {/* V 1.6.6 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.6.6</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Neues Einstellungs-Dashboard:</strong> Vollständige Umstellung der Einstellungsseite auf interaktive Profilkacheln mit Wochentags-Vorschau und fokussiertem Modal-Dialog (<code>ProfileModal</code>) zum Anlegen und Bearbeiten von Benutzerprofilen.</li>
                  <li><strong>Budget-Kategorie „Ausgleich“ &amp; Standard-Wiederherstellung:</strong> Neue Standard-Kategorie für Schuldentransfers (fließt nicht in Gesamtkosten, gleicht aber Salden ab). Automatische Bereitstellung für bestehende Budgets sowie neuer Button zur Wiederherstellung fehlender Standardkategorien.</li>
                  <li><strong>Kalender-Optimierungen:</strong> Fixierte Kalendertage (1–31) beim vertikalen Scrollen auf kleinen Bildschirmen, Farbangleichung der Tagesziffern an die Monate und Verfeinerung der Zelltöne auf <code>slate-700</code> / <code>slate-300</code>.</li>
                </ul>
              </div>

              {/* V 1.6.2 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.6.2</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Lokale Kategorie-Icons &amp; Icon-Picker:</strong> Zuweisung moderner Lucide-Icons für alle Standard-Ausgabekategorien sowie interaktiver Icon-Picker im Kategorie-Modal zur individuellen Zuweisung bei Neuanlage.</li>
                  <li><strong>Harmonisiertes 3-Stufen-Typografie- &amp; Farbsystem:</strong> Bereinigung harter Textfarben und überladener Schriftgewichte (Entfernung von <code>font-extrabold</code>) zugunsten eines harmonischen 3-Ebenen-Systems mit verifizierten WCAG AA/AAA Kontrastwerten.</li>
                  <li><strong>Kalender-Lesbarkeit im Light-Mode:</strong> Dunkle, kontrastreiche Textfarben für alle Buchstabeneinträge und Behebung von unleserlichen Einträgen bei halben Tagen (<code>U/2</code>, <code>K/2</code>, etc.) auf diagonalen Verlaufshintergründen.</li>
                </ul>
              </div>

              {/* V 1.6.1 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-white/10">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 m-0">Version 1.6.1</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <li><strong>Scrollverhalten auf allen Budget-Seiten:</strong> Behebung des Scrollfehlers auf den Budget-Übersichts- und Detailseiten inklusive dynamischem Verlaufshintergrund.</li>
                  <li><strong>Sticky Kalender-Tage &amp; Responsive Layout:</strong> Die Kopfzeile mit den Tagen (1–31) bleibt nun beim vertikalen Scrollen auf kleineren Bildschirmen oben fixiert (analog zur fixierten Monatsspalte beim horizontalen Scrollen).</li>
                  <li><strong>Harmonisierte Überschriften &amp; Spacing:</strong> Optimierung der Überschriftenhöhen, Schriftgrößen und Abstände auf der Kalender-, Budget- und Home-Seite zur maximalen Platzausnutzung auf mobilen Geräten.</li>
                </ul>
              </div>

              {/* V 1.6.0 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 m-0">Version 1.6.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Vollwertiges Modul „Budget- &amp; Reisekostenverwaltung“:</strong> Neue Hauptseite <code>/budget</code> mit KPI-Übersicht, Jahresfiltern und Suchfunktion sowie detaillierte Reise-Budgetansicht <code>/budget/[id]</code> mit vier dedizierten Tabs (Ausgaben, Kategorien &amp; Analytics, Abrechnung &amp; Salden, Teilnehmer).</li>
                  <li><strong>Smart Debt Settlement:</strong> Intelligente Schulden-Minimierung nach Ausgaben-Splits berechnet automatisch die minimale Anzahl an Ausgleichszahlungen („Wer schuldet wem wie viel?“) inklusive Ein-Klick-Export für WhatsApp &amp; Messenger.</li>
                  <li><strong>Manuelle Reise-Synchronisation:</strong> Verknüpfte Reise-Budgets können per Knopfdruck ihre tatsächlichen Gesamtausgaben und geplante Budgetlimits serverlastfrei in die Kalender- und Dashboard-Statistiken übertragen.</li>
                  <li><strong>Smarte Datepicker-Synchronisation:</strong> Auswahl des Startdatums setzt automatisch das Mindestdatum (<code>min</code>) für das Enddatum, wodurch sich der Enddatum-Picker direkt im passenden Monat und Jahr öffnet.</li>
                  <li><strong>Navigation &amp; Menü:</strong> Neuer Hauptnavigationspunkt „Budget“ zwischen Kalenderansicht und Statistiken.</li>
                </ul>
              </div>

              {/* V 1.5.2 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 m-0">Version 1.5.2</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Bugfix Kalender Crash:</strong> Klicks auf den Kalender bei alleinig oder zusätzlich ausgewähltem virtuellem Profil <em>Alle Ferien</em> führten bisher zu einem Datenbank-Absturz. Das virtuelle Profil wird nun für Klick-Aktionen im Kalender korrekt ignoriert, während reguläre Profil-Auswahlen weiterhin normal verarbeitet werden.</li>
                </ul>
              </div>

              {/* V 1.5.1 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 m-0">Version 1.5.1</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Doppel-Kreisdiagramme (Dual Donut Charts):</strong> Gegenseite Gegenüberstellung des aktuellen Jahres mit dem Gesamtdurchschnitt ($Ø$) für *Buchungsstatus*, *Art der Reise* und *Reisetyp* inklusive flüssiger Mount-Animationsverläufe.</li>
                  <li><strong>Statistik-Raster &amp; Symmetrische Jahresverläufe:</strong> Neusortiertes 5-Zeilen-Raster ($1/3$ in Zeilen 1–3, $1/4$ in Zeilen 4–5), Ausrichtung des Jahresverlaufs unter der Hauptzahl bei *Ø Urlaubsdauer* sowie Ergänzung des 3-Jahresverlaufs bei *Budget vs. Realität* und *Genutzte Brückentage*.</li>
                  <li><strong>Widget Finetunings &amp; Easter Egg:</strong> *Urlaubsgewohnheiten* mit verbesserter Untertitel-Typografie und versteckter Easter-Egg Statistik („Was ist arbeiten?“ bei Reisen &gt;20 Tage); *Work - No Work* mit neutralem Badge *% Abwesenheit*.</li>
                  <li><strong>Kachel-Matching Button („+ Neue Reise“):</strong> Button im exakten Kachel-Hintergrunddesign mit identischem Lift- &amp; Glow-Mouseover der Reise-Kacheln.</li>
                </ul>
              </div>

              {/* V 1.5.0 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 m-0">Version 1.5.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Feiertags-Effizienz &amp; Urlaubs-Multiplikator:</strong> Neue Metrik berechnet das Verhältnis von Brutto-Freizeit zu Netto-Urlaubstagen bei Feiertags-Blöcken ($F/U$) mit Anrechnung halber Tage und sonstiger Freistellungen.</li>
                  <li><strong>Statistik-Dashboard Redesign &amp; 4-Spalten-Raster:</strong> Perfekt ausgerichtetes 4-Spalten-Raster (`1/4`, `1/4`, `2/4`), kompakte einzeilige Listenansicht und neues All-Time Widget "Top Reisemonat".</li>
                  <li><strong>Dynamische Arbeitstage &amp; Kalender-Tooltips:</strong> Vollständige Persistierung benutzerdefinierter Arbeitstage (`workingDays`), dynamische Kalender-Wochenenddarstellung sowie Reise-Tooltips mit Wochentag und Datum.</li>
                  <li><strong>Visual Performance &amp; Scroll-Fixes:</strong> Kompaktes, scrollfreies Heatmap-Diagramm ("Urlaubsverteilung über die Jahre") und optimiertes Donut-Chart Spacing.</li>
                </ul>
              </div>

              {/* V 1.4.0 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 m-0">Version 1.4.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>"Halber Tag" Reiseoption:</strong> Einführung der Checkbox "Halber Tag" inklusive Umschalter für "Vormittag (AM)" und "Nachmittag (PM)" beim Erstellen und Bearbeiten von Reisen.</li>
                  <li><strong>Berechnung &amp; Überschneidungslogik:</strong> Exakte Anrechnung von 0,5 Urlaubstagen bei halben Urlaubsreisen im Urlaubskonto und Resturlaubs-Übertrag. Erlaubt zwei halbe Reisen am selben Datum mit zweigeteilter Kalenderanzeige.</li>
                  <li><strong>Transportmittel &amp; Dynamischer Transparenz-Verlauf:</strong> Ergänzung des 7. Transportmittels "Bus" und Einführung eines dynamischen Transparenz-Verlaufs in Markenfarbe (100 % bis 35 % Deckkraft in 10 % Schritten) für Zeilen, Icons und Prozentwerte.</li>
                </ul>
              </div>

              {/* V 1.3.0 */}
              <div className="relative pl-7 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-[#0d141d]" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200 m-0">Version 1.3.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Minimalist Header Redesign:</strong> Cleane Tabs ohne Pillen-Behälter, Brand-Unterstrich für die aktive Seite, reine Icon-Buttons mit Brand-Hover und dezenten vertikalen Trennern.</li>
                  <li><strong>Minimalistisches Mobile-Menü:</strong> Randloses Listen-Design mit Akzentleiste für die aktive Seite und integrierter Profilauswahl.</li>
                  <li><strong>Branding &amp; Jahreswechsler:</strong> "sm4sh's" in Brand-Farbe, vergrößerte Touch-Trefferflächen (`p-2`, 22px Pfeile) und Brand-Farbe bei Mouseover.</li>
                  <li><strong>Kalender-Optimierung:</strong> Transparente Monatsnamen auf Desktop, optimierter Dark-Mode-Kontrast auf Mobile und Ausblenden ungültiger Tage.</li>
                </ul>
              </div>

              {/* V 1.2.1 */}
              <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 1.2.1</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Middleware &amp; Logo-Fix:</strong> Behebung des Redirect-Fehlers in der Proxy-Middleware für statische Bild-Assets (`/logo.svg`), sodass das Logo auf der Anmeldeseite stets korrekt geladen wird.</li>
                </ul>
              </div>

              {/* V 1.2.0 */}
              <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 1.2.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Mobile Responsiveness:</strong> Umfassendes Responsive-Redesign für Smartphones und kleine Bildschirme (`&lt; 768px`).</li>
                  <li><strong>Header &amp; Navigation:</strong> Nur Logo-Icon auf Mobile, aufgeräumtes Mobile-Dropdown mit integrierter Profilauswahl und hohem Z-Index (`z-[100]`).</li>
                  <li><strong>Kalenderansicht:</strong> Touch-freundliches horizontales Wischen (`overflow-x-auto`) mit fixer, blickdichter Monatsspalte (`sticky left-0`).</li>
                  <li><strong>Anmeldeseite:</strong> Optimierte Randabstände (`p-5 sm:p-8`), 48px Touch-Ziele (`h-12`) und iOS Auto-Zoom Schutz (`text-base`).</li>
                </ul>
              </div>

              {/* V 1.1.1 */}
              <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 1.1.1</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Anmeldeseite &amp; Icons:</strong> Korrektur der Logo-SVG-Einbindung (`/favicon.svg`), Schloss-Icon im Passwortfeld und optische Anpassung.</li>
                  <li><strong>GitHub Actions:</strong> Einführung von `run-name` für übersichtliche Release-Titel in der Workflow-Übersicht.</li>
                </ul>
              </div>

              {/* V 1.1.0 */}
              <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 1.1.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>UI &amp; Glassmorphism Redesign:</strong> Edles Dark-Glassmorphic Design für Header/Footer, Redesign der Navigations-Pills, Jahresauswahl, Profilauswahl, Einstellungs- und About-Seite. Behebung des Sticky-Header Spaltfehlers.</li>
                  <li><strong>Hilfe-Popup:</strong> Reaktives Modal via Portal-Rendering (`createPortal`) mit Ganzseiten-Blur und Hinweisen zu Urlaubsideen.</li>
                  <li><strong>Branding &amp; Assets:</strong> Einbindung des Vektor-Logos und aller optimierten Favicon-Größen.</li>
                </ul>
              </div>

              {/* V 1.0.0 */}
              <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
                <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 1.0.0</h3>
                </div>
                <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                  <li><strong>Sicherheits-Härtung:</strong> Sichere kryptografische Authentifizierung für die Session-Verifizierung implementiert und HTTP-Sicherheitsheader hinzugefügt.</li>
                  <li><strong>Abhängigkeiten:</strong> Aktualisierung kritischer Pakete zur Minimierung bekannter Sicherheitsrisiken in Drittanbieter-Bibliotheken.</li>
                  <li><strong>System:</strong> Upgrade der TypeScript-Entwicklungsumgebung auf Version 6.0 für verbesserte Stabilität und modernisierte Compiler-Prüfungen.</li>
                  <li><strong>Daten-Architektur:</strong> Snapshotting-Verfahren für historische Resturlaubstage zur Performancesteigerung bei gleichzeitig smarter, automatischer Cache-Invalidierung bei Vergangenheits-Edits.</li>
                  <li><strong>Bereinigung:</strong> Optimierung der Dateiausschlüsse im Quellcode-Repository.</li>
                </ul>
              </div>

            {/* V 0.9.9 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.9</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Mobile Optimierung:</strong> Responsives Design und Hamburger-Menü für Smartphones eingeführt.</li>
                 <li><strong>UI & Layout:</strong> Neuer Seitenleisten-Button, korrigierte "Idee"-Visualisierung auf dem Dashboard und konsistente Statusfarben.</li>
                 <li><strong>Branding:</strong> Globale Umbenennung in "sm4sh's Urlaubsplaner".</li>
                 <li><strong>Fixes:</strong> Scope-Bug (`isIdea`) im YearlyContributionGraph behoben.</li>
               </ul>
            </div>

            {/* V 0.9.8 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.8</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Statistiken & Engine:</strong> Behebt einen kritischen Fehler in der Urlaubsübertragsberechnung, bei dem Feiertage im vergangenen Jahr fälschlicherweise als genommener Urlaub abgezogen wurden. Die Feiertage aller aktiven Jahre werden nun initial im Hintergrund geladen.</li>
               </ul>
            </div>

            {/* V 0.9.7 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.7</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Kalender:</strong> Die Darstellung im Kalender nutzt ab 3 Einträgen nun ein responsives "Micro-Pills"-Layout (inkl. Grid-Support), um Überlappungen und Overflow zu verhindern.</li>
                 <li><strong>Legende:</strong> "Überstunden" wurden korrekt nach oben zu "Abwesenheit" verschoben. "Gleitzeit" wurde in "Bildungsurlaub" (Kürzel: B) umbenannt.</li>
                 <li><strong>Statistiken:</strong> "Ø Urlaubsdauer" zeigt nun den All-Time-Durchschnitt samt Historie der letzten Jahre; neues Widget "Beliebtes Reiseland" hinzugefügt.</li>
                 <li><strong>Formular (Trips):</strong> Felder "Land" und "Ort" getauscht für eine flüssigere Bedienung.</li>
                 <li><strong>Docker:</strong> Obsoletes `version` Attribut aus `docker-compose.yml` entfernt.</li>
               </ul>
            </div>

            {/* V 0.9.6 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.6</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>UI & Farben:</strong> Globale Farbpalette für Kalendereinträge im Light- und Darkmode komplett überarbeitet, um moderne und konsistente Farbschemata aufzubauen.</li>
                 <li><strong>Statistik-Dashboard:</strong> Kachel-Design optimiert. Alle Inhalte sind nun obenbündig ausgerichtet. Eine neue Multi-Color-Leiste in "Work - No Work" integriert alle Fehltage farbcodiert direkt in den Fortschrittsbalken.</li>
               </ul>
            </div>

            {/* V 0.9.5 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.5</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Daten & Logik:</strong> Behebt einen Fehler bei gestapelten Kalendereinträgen (z.B. Halber Tag Urlaub + Halber Tag Krank), bei dem sich die Einträge gegenseitig überschrieben haben. Diese werden nun sauber addiert und als gestapelte Strings verarbeitet.</li>
                 <li><strong>Features:</strong> Unterstützung für halbe Tage (0.5) "Sonderurlaub" hinzugefügt.</li>
                 <li><strong>Statistiken:</strong> Manuell eingetragene Brückentage werden nun in der Statistik korrekt erfasst und gezählt.</li>
               </ul>
            </div>

            {/* V 0.9.4 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.4</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>UI & Layout (Scrolling):</strong> Behebt ein Problem, bei dem die Dashboard-, Statistik- und Einstellungsseiten nicht mehr gescrollt werden konnten, wenn der Inhalt den Bildschirm überragte. Diese Ansichten haben nun weiche, an das Design angepasste "Custom Scrollbars" (<code>.custom-scrollbar</code>).</li>
               </ul>
            </div>

            {/* V 0.9.3 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.3</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Sicherheit (Passwortschutz):</strong> Ein kritisches Versäumnis wurde behoben, bei dem die Middleware (<code>proxy.ts</code>) die Variable <code>AUTH_ENABLED</code> ignoriert hat. Zuvor wurde die App bei fehlendem <code>APP_PASSWORD</code> für jeden freigegeben, selbst wenn <code>AUTH_ENABLED</code> aktiv war. Nun wird der Zugriff wie geplant strikt verweigert und stattdessen ein Konfigurationsfehler ausgegeben.</li>
                 <li><strong>Konfiguration:</strong> Eine <code>.env.sample</code> Datei wurde als Vorlage hinzugefügt und die Dokumentation / Docker-Dateien bezüglich <code>AUTH_ENABLED</code> aktualisiert.</li>
               </ul>
            </div>

            {/* V 0.9.2 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.2</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Dokumentation:</strong> Die <code>README.md</code> wurde umfassend überarbeitet, um alle neuen Features (Reisen, interaktive Statistiken, Auto-Sync) widerzuspiegeln. Zusätzlich wurde die Docker-Compose Konfiguration mit der Produktionseinrichtung abgeglichen und eine Danksagung an die verwendeten API-Schnittstellen (<code>ferien-api.de</code> & <code>feiertage-api.de</code>) hinzugefügt.</li>
                 <li><strong>UI-Anpassung:</strong> Der vertikale Abstand (Margin) auf der Statistikseite zwischen den großen Jahresgrafiken und den kleineren Widgets wurde verringert, um den Platz auf Desktop-Ansichten besser zu nutzen.</li>
               </ul>
            </div>

            {/* V 0.9.1 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.1</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Daten & Zeitzonen-Bug:</strong> Behebt einen gravierenden Fehler bei der Iteration von Reisedaten. Es wurden teilweise falsche Zeitzonen des Browsers (statt UTC) herangezogen, was dazu führen konnte, dass einzelne Tage beim Eintragen in den Kalender übersprungen oder Reisen gänzlich ignoriert wurden.</li>
                 <li><strong>Jahreswechsel-Bug bei Reisen:</strong> Die Zuordnung von Reise-Tagen wurde grundlegend korrigiert. Eine Reise, die im alten Jahr beginnt und ins neue Jahr reicht, wird nun korrekt und tagesgenau für das jeweilige Jahr in der Urlaubsstatistik abgezogen.</li>
                 <li><strong>Stiller Absturz beim Speichern (Alle Ferien):</strong> Wenn man im Profil "Alle Ferien" auf "Neue Reise" geklickt hat, hat das System stillschweigend abgebrochen (Record to connect not found), wodurch keine Reise gespeichert wurde. Dies wurde gefixt, es werden nun standardmäßig alle Mitglieder ausgewählt, und im Fehlerfall wird dem Nutzer nun eine sprechende Fehlermeldung (<code>alert</code>) angezeigt.</li>
                 <li><strong>Design & Layout:</strong> Verringert unnötig großen Leerraum zwischen den Kacheln auf der Statistik-Seite.</li>
               </ul>
            </div>

            {/* V 0.9.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.9.0</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Premium Light-Mode:</strong> Komplettes Re-Design des hellen Modus mit wärmeren Hintergründen, responsiven Radial-Gradienten und dreidimensionalen Cards.</li>
                 <li><strong>Design-Konformität (WCAG):</strong> Bessere Farbkontraste für Statusfarben, transparente Navigationsleiste mit Blur-Effekt und flexible Anpassung der Statistik-Widgets an das jeweilige Theme.</li>
                 <li><strong>Polishing:</strong> Unzählige kleine Fehler in Farb- und Kontrastwerten (z.B. bei Durchschnittswerten, Hilfe-Popups und Legenden) wurden behoben, um einen nahtlosen Wechsel zwischen Hell und Dunkel zu garantieren.</li>
               </ul>
            </div>

            {/* V 0.8.4 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.8.4</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Code Review Phase 2 (Performance):</strong> Behebt O(n²) Lookups im Kalender-Render via <code>useMemo</code>-Maps für spürbar flüssigere Kalenderansicht.</li>
                 <li><strong>Performance:</strong> Führt Caching in der Statistik-Berechnung ein, um exponentielle Rekursion zu verhindern.</li>
                 <li><strong>Performance:</strong> Redundante Fetch-Calls für Schulferien zwischen Hydrator und Kalender wurden vereint.</li>
                 <li><strong>Performance:</strong> Diverse <code>useMemo</code>-Optimierungen in der Dashboard- und Statistikansicht.</li>
               </ul>
            </div>

            {/* V 0.8.3 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.8.3</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Code Review Phase 1:</strong> Behebt einen potenziellen Auth-Bypass bei fehlender Config und aktiviert sichere Cookies für Produktion.</li>
                 <li><strong>Stabilität:</strong> Fügt robuste Zod-Validierung für externe Ferien/Feiertags-APIs hinzu, um Abstürze zu vermeiden.</li>
                 <li><strong>Performance:</strong> Behebt einen Render-Bug im Donut-Chart (React Strict Mode Kompatibilität).</li>
               </ul>
            </div>

            {/* V 0.8.2 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.8.2</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Sabbatical Bugfixes:</strong> Sabbaticals können nun absturzfrei im Kalender manuell eingetragen werden, erstrahlen dort endlich in ihrem korrekten Himmelblau und werden auch auf dem Dashboard sauber in der "Urlaubsverteilung über die Jahre" angezeigt.</li>
               </ul>
            </div>

            {/* V 0.8.1 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.8.1</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Statistik Design:</strong> Revert der Recharts-Kreisdiagramme für "Buchungsstatus" und "Art der Reise" zurück auf das cleane, selbsterstellte SVG-Design inkl. platzsparender Legende.</li>
               </ul>
            </div>

            {/* V 0.8.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.8.0</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Erweiterte Statistiken:</strong> Interaktive Recharts-Graphen für den "Urlaubs-Guthaben Verlauf", "Krankheitstage nach Wochentag" und "Kosten vs. Reisedauer" zur Statistikseite hinzugefügt.</li>
                 <li><strong>Statistik Layout:</strong> Neue, sauber getrennte Jahresauswertung am oberen Rand der Statistikseite sowie optimierte Hydration für ein robusteres Neuladen.</li>
                 <li><strong>Sabbatical (Auszeit):</strong> Sabbaticals haben ab sofort eine eigenständige Kategorie (`A`) und erstrahlen im Kalender nun farblich abgesetzt in Himmelblau.</li>
               </ul>
            </div>

            {/* V 0.7.1 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.7.1</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Design-Feinschliff:</strong> Dashboard und Statistik nutzen nun dieselbe Breite. Die Jahresübersicht ist vergrößert und besser zentriert.</li>
                 <li><strong>Statistik-Graphen:</strong> Kreisdiagramme haben kontrastreichere Farben, und die Darstellung der Reisetypen ist nun extrem sauber und modern ohne Balken gelöst.</li>
                 <li><strong>Einstellungen:</strong> Wochentage lassen sich nun via eleganter, kalender-ähnlicher Kästchen-Buttons umschalten.</li>
               </ul>
            </div>

            {/* V 0.7.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.7.0</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Statistik-Seite:</strong> Eine völlig neue, umfangreiche Statistikseite mit Auswertungen zu Urlaubsdauer, Budget und Reisearten.</li>
                 <li><strong>Virtueller User 'AlleFerien':</strong> Ein neuer virtueller Profil-Eintrag, der eine gebündelte Schulferienübersicht aller 16 Bundesländer liefert.</li>
                 <li><strong>Auto-Archivierung:</strong> Vergangene Reisen werden beim Öffnen der App automatisch auf "Abgeschlossen" gesetzt.</li>
                 <li><strong>Reisekalkulation:</strong> Sabbaticals, Sonderurlaube, Mobiles Arbeiten und Überstundenabbau verbrauchen als Reiseart nun keinen regulären Urlaub mehr.</li>
               </ul>
            </div>

            {/* V 0.6.3 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.6.3</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Rollover-Fix:</strong> Ein Fehler beim Jahreswechsel wurde behoben, bei dem die Urlaubstage von Reisen/Trips im Vorjahr beim Ausrechnen des Resturlaubs ignoriert wurden.</li>
                 <li><strong>Wochenenden & Feiertage:</strong> Manuell an arbeitsfreien Tagen oder Feiertagen eingetragene Urlaubstage im Kalender ("U") kosten nun keine Tage mehr vom Urlaubsbudget.</li>
               </ul>
            </div>

            {/* V 0.6.2 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.6.2</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Startjahr:</strong> In den Profil-Einstellungen kann nun das Startjahr festgelegt werden, ab dem das Urlaubsbudget (inklusive Resturlaub) gezählt wird. Ideal für neue Nutzer, die in späten Jahren dazustoßen.</li>
                 <li><strong>Trip Status Farben:</strong> Die Farben für "In Planung", "Idee" und "Gebucht" wurden verfeinert. Die Option "Ansparphase" wurde entfernt.</li>
               </ul>
            </div>

            {/* V 0.6.1 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.6.1</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Auto-Cleanup:</strong> Manuelle Kalendereinträge, die sich mit Trips überschneiden, werden nun automatisch gelöscht.</li>
                 <li><strong>Frontend Sync:</strong> Nach dem Hinzufügen, Bearbeiten oder Löschen von Trips wird der Zustand live im Store aktualisiert.</li>
                 <li><strong>Dashboard Redesign:</strong> Kompaktere Statistiken, Github-Style Jahresübersicht, und aufgeräumte UI Elemente.</li>
               </ul>
            </div>

            {/* V 0.6.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.6.0</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Trips & Reisen:</strong> Neues Modell für Ausflüge, das automatisch im Kalender blockiert.</li>
                 <li><strong>Individuelle Arbeitstage:</strong> Arbeitstage pro Profil einstellbar, Feiertage/Wochenenden kosten keinen Urlaub mehr.</li>
                 <li><strong>Home Dashboard:</strong> Startseite durch ein neues Premium-Dashboard ersetzt.</li>
               </ul>
            </div>

            {/* V 0.5.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.5.0</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Premium UI:</strong> Neues Kachel-Design mit abgerundeten Ecken, Glassmorphism-Elementen und subtilem Glow im Darkmode für ein hochwertigeres Look & Feel.</li>
                 <li><strong>Mobiles Arbeiten:</strong> Home-Office (`M`) und halbe Home-Office-Tage (`Shift+M`) können nun im Kalender eingetragen und in der Statistik separat erfasst werden.</li>
                 <li><strong>Ergonomie & Layout:</strong> Statistiken und Legende lassen sich nun individuell ein- und ausklappen. Das Profil-Menü wurde linksbündig ausgerichtet und alle Farbcodes global über CSS-Variablen harmonisiert.</li>
               </ul>
            </div>

            {/* V 0.4.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.4.0</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Layout:</strong> Die Seitenleiste (Statistik & Legende) ist nun über einen mittig platzierten, deutlich sichtbaren Pfeil-Button einklappbar, um mehr Platz für den Kalender zu bieten.</li>
                 <li><strong>Neue Kürzel:</strong> Halbtage für Urlaub (Shift+U), Krankheit (Shift+K) und Überstunden (Shift+Ü) lassen sich nun intuitiver eintragen und werden mit U/2, K/2 und Ü/2 (im helleren Farbton) im Kalender angezeigt.</li>
               </ul>
            </div>

            {/* V 0.3.9 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.3.9</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Docker Build-Cache:</strong> Ein kritischer Fehler wurde behoben, bei dem Next.js während des Docker-Builds Standardprofile generierte und diese fest ins Cache-HTML einbrannte, was nach dem Start zu unsichtbaren Profilen oder "Foreign Key"-Fehlern beim Eintragen von Urlauben führte.</li>
               </ul>
            </div>

            {/* V 0.3.8 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.3.8</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Datenbank Fehler:</strong> Ein Fehler beim Hinzufügen von Urlauben nach einem Datenbank-Reset wurde behoben. Der Browser bereinigt nun automatisch alte Profil-IDs, die nicht mehr existieren.</li>
               </ul>
            </div>

            {/* V 0.3.7 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.3.7</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Dokumentation:</strong> Das Docker Compose-Beispiel in der README wurde auf benannte Volumes (`urlaubsplaner_data:/app/data`) aktualisiert.</li>
               </ul>
            </div>

            {/* V 0.3.6 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
               <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
               <div className="flex items-center gap-3 mb-2">
                 <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.3.6</h3>
               </div>
               <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                 <li><strong>Docker SQLite-Rechte:</strong> Ein Problem mit fehlenden Schreibrechten beim Einhängen lokaler Verzeichnisse unter Linux-Host-Systemen wurde behoben, indem das Dateisystem-Volume (`./data:/app/data`) in ein natives Docker-Volume (`urlaubsplaner_data:/app/data`) umgewandelt wurde.</li>
               </ul>
            </div>

            {/* V 0.3.5 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 m-0">Version 0.3.5</h3>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>Passwort-Fix über HTTP:</strong> Das Cookie-Attribut <code>secure</code> wurde deaktiviert, damit die Anmeldung über unverschlüsselte lokale Netzwerkverbindungen (z. B. auf dem Raspberry Pi) nicht vom Browser blockiert wird.</li>
              </ul>
            </div>

            {/* V 0.3.4 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.3.4</h3>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>Port-Korrektur:</strong> Die Portweiterleitung in <code>docker-compose.yml</code> wurde auf <code>8666:8666</code> korrigiert, um Erreichbarkeitsprobleme zu beheben.</li>
                <li><strong>Datenbank-Persistence:</strong> Der SQLite-Pfad wurde im Dockerfile auf <code>/app/data/dev.db</code> gelegt und im Compose-Setup als robustes Verzeichnis-Volume (<code>./data:/app/data</code>) konfiguriert.</li>
              </ul>
            </div>

            {/* V 0.3.3 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.3.3</h3>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>Docker Fix 3:</strong> Die Datenbank-URL wurde im Dockerfile wieder auf <code>/app/prisma/dev.db</code> zurückgesetzt, um Berechtigungsfehler (<em>unable to open database file</em>) bei existierenden Volume-Mounts zu beheben.</li>
                <li><strong>Port-Anpassung:</strong> Die <code>docker-compose.yml</code> lauscht nun standardmäßig auf dem gewünschten Port <code>8666</code>.</li>
              </ul>
            </div>

            {/* V 0.3.2 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.3.2</h3>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>Docker Fix 2:</strong> Behebung von <code>Cannot find module</code> Fehlern für <code>dotenv</code> und <code>@prisma/config</code> beim Starten des Containers.</li>
              </ul>
            </div>

            {/* V 0.3.1 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.3.1</h3>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>Docker Fix:</strong> Die neue <code>prisma.config.ts</code> wird nun ordnungsgemäß ins Production-Image kopiert.</li>
              </ul>
            </div>

            {/* V 0.3.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.3.0</h3>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>Prisma 7 Upgrade:</strong> Vollständiges Upgrade auf Prisma 7.8 unter Verwendung des neuen <code>@prisma/adapter-libsql</code> für verbesserte Performance und &quot;Rust-free&quot; Execution.</li>
                <li><strong>Node 22:</strong> Upgrade des Docker-Basis-Images auf Node 22 für Prisma 7 Kompatibilität und besseren Support in GitHub Actions.</li>
              </ul>
            </div>

            {/* V 0.2.3 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.2.3 & 0.2.2</h3>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>Standard-Port:</strong> Wechsel von 3000 auf 8666, um Konflikte mit anderen Diensten zu vermeiden.</li>
                <li><strong>Docker Build:</strong> Fixes für Next.js Prerendering und Prisma CLI Versionskonflikte.</li>
              </ul>
            </div>

            {/* V 0.2.1 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.2.1</h3>
                <span className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md font-medium">Release</span>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>GitHub Actions:</strong> Automatisierte CI/CD Pipeline für Docker-Image Builds über ghcr.io.</li>
                <li><strong>Docker Compose:</strong> Bereitstellung einer fertigen <code>docker-compose.prod.yml</code> Vorlage.</li>
              </ul>
            </div>

            {/* V 0.2.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.2.0</h3>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>UI/UX Redesign:</strong> Wechsel auf ein tiefes Anthrazit im Darkmode und Einführung der neuen <code>#0088c2</code> Brand-Farbe.</li>
                <li><strong>Kalender Redesign:</strong> Die Kalender-Matrix nutzt nun direkt die Farben der Legende als Hintergrund. Die Personenfarbe dient zur besseren Unterscheidung als Rahmen.</li>
                <li><strong>Tooltips:</strong> Wochentage und detaillierte Datumsanzeigen beim Hover über Kalendertage.</li>
                <li><strong>Jahreswechsel & Resturlaub:</strong> Komplexe rekursive Logik für die automatische Übertragung von ungenutztem Resturlaub in Folgejahre.</li>
                <li><strong>API Schutzmechanismen:</strong> Sperre für Jahre vor 2022 und Begrenzung auf +4 Jahre ab aktuellem Jahr zur Schonung von externen Rate Limits.</li>
                <li><strong>Overrides:</strong> Neues System, um Urlaubsansprüche für einzelne Jahre isoliert anpassen zu können.</li>
              </ul>
            </div>

            {/* V 0.1.0 */}
            <div className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-700">
              <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600" />
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 m-0">Version 0.1.0</h3>
                <span className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md font-medium">Initial Release</span>
              </div>
              <ul className="list-disc list-outside ml-4 mt-2 space-y-1 text-slate-600 dark:text-slate-400">
                <li><strong>Grundgerüst:</strong> Next.js App Router Setup mit Tailwind CSS und Prisma (SQLite).</li>
                <li><strong>Kalender-Engine:</strong> Tastaturgesteuerte schnelle Eingabe von Urlauben, Krankheitstagen und Dienstreisen.</li>
                <li><strong>API Anbindung:</strong> Automatischer Sync für länderspezifische Feiertage und Schulferien mit internem Caching.</li>
                <li><strong>Statistiken:</strong> Live-Berechnung von genommenen Tagen, Resturlaub und Warnungen bei drohendem Verfall von Urlaubsansprüchen.</li>
                <li><strong>Profilverwaltung:</strong> Anlage und Verwaltung von mehreren Familienmitgliedern oder Kollegen.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
)
}
