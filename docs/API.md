# Externe REST-API (`GET /api/v1/summary`)

Schreibgeschützte JSON-Schnittstelle für Home Assistant, Homepage (`customapi`), Smart Mirrors und eigene Dashboards.

## 1. Überblick & Datenschutz

- **Endpunkt:** `GET /api/v1/summary` (optional `OPTIONS` für CORS-Preflight)
- **Caching:** `Cache-Control: no-store`
- **Zugriffsart:** Strikt lesend (löst weder automatische Jahressnapshots noch Auto-Archivierungen aus)
- **Datenschutz-Standard:** Ohne explizites `?include=` werden keine Krankheitstage, keine Kosten oder Budgets, keine kommenden Reiselisten, keine Schulferien, keine Packlisten und keine Arbeitszeit-Statistiken ausgegeben. Freitext-Notizen (`notes`), Ausgaben-Belege, Splits, externe Gästenamen und das virtuelle Profil `ALLE_FERIEN` werden grundsätzlich nie über die API ausgegeben.

## 2. Authentifizierung & Umgebungsvariablen

| Variable | Pflicht | Standard | Beschreibung |
| :--- | :---: | :--- | :--- |
| `API_KEY` | Ja (bei `AUTH_ENABLED=true`) | leer | Geheimer Schlüssel für den API-Zugriff. Bleibt er bei aktiviertem Passwortschutz leer, liefert der Endpunkt `HTTP 503` (deaktiviert). Ist `AUTH_ENABLED=false` und `API_KEY` leer, ist der Endpunkt im lokalen Netz offen. |
| `AUTH_ENABLED` | Nein | `true` | Steuert zusammen mit `API_KEY`, ob die API ohne Schlüssel deaktiviert oder offen läuft. |
| `TZ` | Nein | `Europe/Berlin` | Zeitzone für `today`, `year` und alle tagesgenauen Countdowns (`days_until`, `days_remaining`). Ungültige Werte fallen auf `Europe/Berlin` zurück. |
| `API_CORS_ORIGIN` | Nein | leer | Optionaler Origin-Wert für direkte Browser-Zugriffe (z. B. `http://localhost:8080`). Setzt `Access-Control-Allow-Origin`, `Access-Control-Allow-Headers: Authorization, X-API-Key`, `Access-Control-Allow-Methods: GET, OPTIONS` und `Vary: Origin`. |

Übergabe des API-Schlüssels ausschließlich per HTTP-Header (nicht als URL-Parameter, damit er nicht in Proxy-Logs landet):

- `Authorization: Bearer <API_KEY>` (Groß-/Kleinschreibung von `Bearer` egal)
- alternativ `X-API-Key: <API_KEY>`

Der Vergleich erfolgt in konstanter Zeit über `timingSafeEqual` auf SHA-256-Hashes.

## 3. Query-Parameter

| Parameter | Typ / Wertebereich | Standard | Beschreibung |
| :--- | :--- | :--- | :--- |
| `profile` | String (kommagetrennt) | alle realen Profile | Filtert auf ein oder mehrere Profile per `id`, Profil-Slug oder Name (Groß-/Kleinschreibung egal). Beispiel: `?profile=max_mustermann,sarah_schmidt`. |
| `year` | Integer (`2022`..`2100`) | aktuelles Jahr in `TZ` | Zieljahr für Urlaubskonto, Resturlaub/Verfall, Effizienz, `stats` und `sick`. |
| `statuses` | String (kommagetrennt) | `Gebucht,In Planung` | Reisestatus, die für laufende/nächste Reisen, `upcoming_trips` und `next_vacation_day_*` (Quelle `"trip"`) zählen. |
| `types` | String (kommagetrennt) | `Urlaub` | Reisetypen, die für `current_trip_*`, `next_trip_*` und `upcoming_trips` zählen. |
| `include` | String (kommagetrennt) | leer | Schaltet optionale Datenblöcke frei: `trips` (Alias: `upcoming_trips`), `packing`, `vacations` (Alias: `school_vacations`), `stats`, `sick`, `costs`. |
| `limit` | Integer (`1`..`20`) | `5` | Maximale Anzahl Einträge in `upcoming_trips` (nur relevant mit `include=trips`). |
| `expiryWarningDays` | Integer (`0`..`365`) | `null` | Steuert `carryover_warning_active`: Ohne Angabe ist die Warnung im aktuellen Jahr aktiv, solange Tage vor/am Stichtag gefährdet sind; mit Wert erst ab `carryover_days_until_expiry <= expiryWarningDays`. |

## 4. Profil-Slugs (`by_profile.<slug>`)

Alle ausgewählten Profile erscheinen sowohl im Array `profiles[]` als auch als Schlüssel im Objekt `by_profile`. Der Schlüssel wird stabil aus dem Profilnamen erzeugt, damit sich Pfade bei geänderter Reihenfolge nicht verschieben:

1. Deutsche Umlaute ersetzen: `ä` -> `ae`, `ö` -> `oe`, `ü` -> `ue`, `ß` -> `ss`
2. Kleinschreibung und Entfernen von Akzentzeichen
3. Nicht-alphanumerische Zeichen durch Unterstrich `_` ersetzen (geeignet für Punkt-Notation in Home Assistant Jinja2 und Homepage YAML)
4. Führende/abschließende `_` entfernen; leerer Name wird zu `profile`
5. Bei Namenskollisionen werden `_2`, `_3`, ... angehängt

Beispiel: `Jürgen Müller` -> `by_profile.juergen_mueller`. Die tatsächlichen Slugs deiner eigenen Installation findest du zusätzlich direkt in der App unter **Hilfe -> Technik & API**.

## 5. Feld-Referenz (Standardantwort)

### 5.1 Meta (Top-Level)

| Feld | Typ | Beschreibung |
| :--- | :--- | :--- |
| `api_version` | `"1"` | Version des Antwortformats. |
| `year` | `number` | Ausgewertetes Zieljahr. |
| `today` | `string` (`YYYY-MM-DD`) | Heutiges Datum in der aktiven Zeitzone (`timezone`). |
| `timezone` | `string` | Verwendete IANA-Zeitzone (z. B. `Europe/Berlin`). |
| `updated_at` | `string` (ISO-8601) | Zeitstempel der Erstellung in UTC. |
| `profile_count` | `number` | Anzahl der in `profiles` enthaltenen Profile. |

### 5.2 Aktiver Urlaub & laufende Reise

| Feld | Typ | Ebene | Beschreibung |
| :--- | :--- | :--- | :--- |
| `is_on_vacation` | `boolean` | Top + Profil | `true`, wenn heute eine passende Reise läuft oder ein manueller Urlaubseintrag (`U`/`2`) an einem Arbeitstag liegt. Top-Level ist `true`, sobald mindestens ein Profil im Urlaub ist. |
| `current_trip_title` | `string \| null` | Top + Profil | Titel der aktuell laufenden Reise (Top-Level: die zuerst endende). |
| `current_trip_start` | `string \| null` | Top + Profil | Startdatum (`YYYY-MM-DD`). |
| `current_trip_end` | `string \| null` | Top + Profil | Enddatum (`YYYY-MM-DD`). |
| `current_trip_days_remaining` | `number \| null` | Top + Profil | Kalendertage bis einschließlich Reiseende (`0` am letzten Tag). |
| `current_trip_profiles` | `string[]` | Top | Profilnamen der ausgewählten Teilnehmer der laufenden Reise. |

### 5.3 Nächster Urlaubstag (Kalender + Reisen kombiniert)

Berücksichtigt sowohl einzelne manuelle Kalendereinträge (`U`/`2` an einem Arbeitstag) als auch echte Urlaubstage aus Reisen mit `dayCost > 0`. Wochenenden, Feiertage, `NONE`-Feierabend-Randtage und durch Krankheit überschriebene Tage werden übersprungen.

| Feld | Typ | Ebene | Beschreibung |
| :--- | :--- | :--- | :--- |
| `next_vacation_day_date` | `string \| null` | Top + Profil | Frühester Urlaubstag ab einschließlich heute (`YYYY-MM-DD`). |
| `next_vacation_day_days_until` | `number \| null` | Top + Profil | Kalendertage bis dahin (`0` = heute). |
| `next_vacation_day_source` | `"trip" \| "entry" \| null` | Top + Profil | Quelle des nächsten Urlaubstags. Bei Gleichstand am selben Datum gewinnt `"trip"`. |
| `next_vacation_day_is_half` | `boolean \| null` | Top + Profil | `true`, wenn der Tag halbtags ist (auf Top-Level nur, wenn alle beteiligten Profile am frühesten Datum halbtags haben). |
| `next_vacation_day_profiles` | `string[]` | Top | Namen der ausgewählten Profile mit Urlaub an diesem frühesten Datum. |

### 5.4 Nächste Reise (nur `Trip`-Einträge)

Zählt ausschließlich angelegte Reisen mit passendem `statuses` und `types` und `startDate >= today`.

| Feld | Typ | Ebene | Beschreibung |
| :--- | :--- | :--- | :--- |
| `next_trip_title` | `string \| null` | Top + Profil | Titel der nächsten Reise. |
| `next_trip_start` | `string \| null` | Top + Profil | Startdatum (`YYYY-MM-DD`). |
| `next_trip_end` | `string \| null` | Top + Profil | Enddatum (`YYYY-MM-DD`). |
| `next_trip_days_until` | `number \| null` | Top + Profil | Kalendertage bis Reisebeginn (`0` = startet heute). |
| `next_trip_duration_days` | `number \| null` | Top + Profil | Dauer der Reise in Tagen (bei `isHalfDay` halbiert). |
| `next_trip_status` | `string \| null` | Top + Profil | Status (z. B. `Gebucht`, `In Planung`). |
| `next_trip_location` | `string \| null` | Top + Profil | Ort und Land (doppelter Ländername wird vermieden). |
| `next_trip_profiles` | `string[]` | Top | Profilnamen der ausgewählten Teilnehmer. |

### 5.5 Urlaubskonto & Resturlaub/Verfall

Die Berechnung des Jahresübertrags nutzt exakt dieselbe Logik wie die Web-App (`getProfileStatsForYear`). Top-Level-Werte summieren alle für `year` aktiven Profile (`is_active_for_year === true`).

| Feld | Typ | Ebene | Beschreibung |
| :--- | :--- | :--- | :--- |
| `leave_total` | `number` | Top + Profil | Gesamtanspruch inklusive Zusatzurlaub und Vorjahresübertrag (vor etwaigem Verfall). |
| `leave_effective_total` | `number` | Top + Profil | Effektiver Anspruch (`leave_total - carryover_expired`). |
| `leave_taken` | `number` | Top + Profil | Bis einschließlich heute genommene Urlaubstage im Zieljahr. |
| `leave_planned_future` | `number` | Top + Profil | Nach heute noch im Zieljahr geplante Urlaubstage (Einträge und Reisen). |
| `leave_taken_or_planned` | `number` | Top + Profil | Summe aus `leave_taken` und `leave_planned_future`. |
| `leave_remaining` | `number` | Top + Profil | Noch frei verplanbare Urlaubstage (`leave_effective_total - leave_taken_or_planned`). |
| `carryover_total` | `number` | Top + Profil | Berechneter Resturlaub-Übertrag aus dem Vorjahr. |
| `carryover_at_risk` | `number` | Top + Profil | Vor/am Stichtag noch nicht durch Urlaub gedeckter Übertrag; nach dem Stichtag `0`. |
| `carryover_expired` | `number` | Top + Profil | Nach dem Stichtag verfallener Übertrag; vor/am Stichtag `0`. |
| `carryover_expiry_date` | `string \| null` | Top + Profil | Verfallsdatum im Zieljahr (`YYYY-MM-DD`). Top-Level: frühestes Datum der Profile mit `carryover_total > 0`. |
| `carryover_days_until_expiry` | `number \| null` | Top + Profil | Tage bis zum Stichtag (negativ nach Ablauf). |
| `carryover_warning_active` | `boolean` | Top + Profil | `true`, solange `carryover_at_risk > 0`, der Stichtag noch nicht vorbei ist und `expiryWarningDays` erfüllt wird. |

### 5.6 Feiertag & Feiertags-Effizienz

| Feld | Typ | Ebene | Beschreibung |
| :--- | :--- | :--- | :--- |
| `next_holiday_name` | `string \| null` | Top + Profil | Name des nächsten gesetzlichen Feiertags (pro Profil im eigenen Bundesland). |
| `next_holiday_date` | `string \| null` | Top + Profil | Datum (`YYYY-MM-DD`). |
| `next_holiday_days_until` | `number \| null` | Top + Profil | Kalendertage bis dahin (`0` = heute). |
| `holiday_efficiency_extra_days` | `number` | Top + Profil | Durch Brückentage/Feiertage zusätzlich gewonnene freie Tage im Zieljahr (Top-Level: Summe). |
| `holiday_efficiency_multiplier` | `number` | Top + Profil | Hebelwirkung `F / U` (Top-Level: Durchschnitt der Profile mit Wert `> 0`). |
| `best_holiday_block` | `object \| null` | Profil | Bester Freizeitblock: `start_date`, `end_date`, `total_free_days`, `used_vacation_days`, `multiplier`, `holidays` (`string[]`). |

### 5.7 Zusätzliche Profil-Stammdaten (`profiles[]` & `by_profile.<slug>`)

| Feld | Typ | Beschreibung |
| :--- | :--- | :--- |
| `id` | `string` | Eindeutige Profil-UUID. |
| `name` | `string` | Anzeigename des Profils. |
| `slug` | `string` | Normalisierter Schlüssel in `by_profile`. |
| `color` | `string` | Hex-Farbcode des Profils. |
| `state_code` | `string` | Bundesland-Code (z. B. `NW`, `BY`). |
| `is_active_for_year` | `boolean` | `false`, wenn `year` vor dem `startYear` des Profils liegt. |

## 6. Optionale Blöcke (`?include=...`)

### `include=trips` (Alias: `upcoming_trips`)

Ergänzt `upcoming_trips` (Array auf Top-Level, begrenzt durch `limit`, Default `5`, max. `20`):

| Feld | Typ | Beschreibung |
| :--- | :--- | :--- |
| `id`, `title`, `type`, `status` | `string` | Basisdaten der Reise. |
| `start_date`, `end_date` | `string` | Zeitraum (`YYYY-MM-DD`). |
| `days_until` | `number` | Tage bis Start (`0` = heute). |
| `duration_days` | `number` | Reisedauer in Tagen (bei `isHalfDay` halbiert). |
| `location` | `string \| null` | Ort/Land ohne doppelten Länderzusatz. |
| `profiles` | `string[]` | Namen der ausgewählten Teilnehmer. |
| `is_active` | `boolean` | `true`, wenn die Reise heute läuft. |
| `budget`, `cost` | `number \| null` | Nur zusätzlich mit `include=costs`. |
| `packing` | `PackingSummary \| null` | Nur zusätzlich mit `include=packing`. |

### `include=packing`

Ergänzt Packlisten-Daten für die nächste Reise (`next_trip_packing`) sowie für die nächste kommende Packliste inklusive eigenständiger Listen ohne verknüpften Trip (`next_packing_list`).

Gemeinsame Packlisten-Felder:

| Feld | Typ | Beschreibung |
| :--- | :--- | :--- |
| `id`, `title` | `string` | ID und Titel der Packliste. |
| `total_items` | `number` | Gesamtanzahl aller Einträge. |
| `packed_items` | `number` | Bereits eingepackte Einträge. |
| `remaining_items` | `number` | Noch offene Einträge (`total_items - packed_items`). |
| `percent` | `number` | Pack-Fortschritt in Prozent (`0`..`100`). |
| `needs_purchase` | `number` | Einträge mit Status „noch besorgen“. |
| `unassigned_shared` | `number` | Gemeinsame Einträge ohne zugewiesene Person. |
| `purchase_items` | `string[]` | Bis zu 20 noch nicht eingepackte Einkaufs-Titel (sortiert nach `order`, ohne `notes`). |

Zusätzliche Felder nur auf `next_packing_list`: `trip_id` (`string | null`), `start_date` (`string | null`), `end_date` (`string | null`), `days_until` (`number | null`), `is_active` (`boolean`).

Zusätzliche persönliche Felder unter `by_profile.<slug>.next_trip_packing` und `by_profile.<slug>.next_packing_list`:

| Feld | Typ | Beschreibung |
| :--- | :--- | :--- |
| `my_total_items` | `number` | Dieser Person zugewiesene Einträge. |
| `my_packed_items` | `number` | Davon bereits eingepackt. |
| `my_remaining_items` | `number` | Davon noch offen. |
| `my_percent` | `number` | Persönlicher Pack-Fortschritt in Prozent. |
| `my_needs_purchase` | `number` | Persönlich noch zu besorgende Einträge. |
| `my_purchase_items` | `string[]` | Bis zu 20 persönliche Einkaufs-Titel (sortiert nach `order`). |

### `include=vacations` (Alias: `school_vacations`)

Ergänzt `next_school_vacation` (Top-Level aus dem ersten ausgewählten Profil sowie pro Profil im eigenen Bundesland): `name`, `start_date`, `end_date`, `days_until`, `is_active`, `state_code`.

### `include=stats` (nur pro Profil)

| Feld | Typ | Beschreibung |
| :--- | :--- | :--- |
| `work_days_possible` | `number` | Mögliche Arbeitstage im Zieljahr (abzüglich Wochenenden und Feiertage des Profils). |
| `work_days_net` | `number` | Verbleibende Netto-Arbeitstage nach Urlaub, Krankheit, Sabbatical und Sonderurlaub. |
| `absence_ratio_percent` | `number` | Abwesenheitsquote in Prozent. |
| `bridge_days_used` | `number` | Im Zieljahr genutzte Brückentage. |
| `mobile_days` | `number` | Tage mit mobilem Arbeiten (`M`/`5`, Workations, `Mobiles Arbeiten`-Reisen). |

### `include=sick`

Ergänzt `sick_days` (auf Top-Level als Summe und pro Profil) für das Zieljahr.

### `include=costs`

Ergänzt `next_trip_budget` und `next_trip_cost` (Top-Level und pro Profil) sowie `budget` und `cost` innerhalb von `upcoming_trips[]` (in Kombination mit `include=trips`).

## 7. HTTP-Statuscodes

| Code | Bedeutung |
| :---: | :--- |
| `200` | Erfolgreiche Antwort mit JSON-Summary. |
| `400` | Ungültiger Query-Parameter (`year`, `limit`, `expiryWarningDays` oder unbekannter `include`-Wert). |
| `401` | Fehlender oder falscher API-Schlüssel. |
| `404` | `?profile=...` passte auf kein Profil (Antwort enthält `available_profiles` mit `id`, `name`, `slug`). |
| `503` | `AUTH_ENABLED=true`, aber `API_KEY` ist nicht konfiguriert. |

## 8. Beispiel-Antwort (`GET /api/v1/summary?include=trips,packing`)

```json
{
  "api_version": "1",
  "year": 2026,
  "today": "2026-12-29",
  "timezone": "Europe/Berlin",
  "updated_at": "2026-12-29T10:30:00.000Z",
  "is_on_vacation": false,
  "current_trip_title": null,
  "current_trip_start": null,
  "current_trip_end": null,
  "current_trip_days_remaining": null,
  "current_trip_profiles": [],
  "next_trip_title": "Sommerurlaub Mallorca",
  "next_trip_start": "2027-07-12",
  "next_trip_end": "2027-07-24",
  "next_trip_days_until": 195,
  "next_trip_duration_days": 13,
  "next_trip_status": "Gebucht",
  "next_trip_location": "Palma de Mallorca, Spanien",
  "next_trip_profiles": ["Max Mustermann"],
  "next_vacation_day_date": "2027-01-04",
  "next_vacation_day_days_until": 6,
  "next_vacation_day_source": "entry",
  "next_vacation_day_is_half": false,
  "next_vacation_day_profiles": ["Max Mustermann"],
  "leave_total": 33,
  "leave_effective_total": 33,
  "leave_taken": 25,
  "leave_planned_future": 0,
  "leave_taken_or_planned": 25,
  "leave_remaining": 8,
  "carryover_total": 3,
  "carryover_at_risk": 0,
  "carryover_expired": 0,
  "carryover_expiry_date": "2026-03-31",
  "carryover_days_until_expiry": -273,
  "carryover_warning_active": false,
  "next_holiday_name": "Neujahr",
  "next_holiday_date": "2027-01-01",
  "next_holiday_days_until": 3,
  "holiday_efficiency_extra_days": 11,
  "holiday_efficiency_multiplier": 2.83,
  "profile_count": 1,
  "profiles": [
    {
      "id": "example-uuid",
      "name": "Max Mustermann",
      "slug": "max_mustermann",
      "color": "#10b981",
      "state_code": "NW",
      "is_active_for_year": true,
      "is_on_vacation": false,
      "next_vacation_day_date": "2027-01-04",
      "next_vacation_day_days_until": 6,
      "next_vacation_day_source": "entry",
      "next_vacation_day_is_half": false,
      "leave_remaining": 8,
      "best_holiday_block": {
        "start_date": "2026-05-22",
        "end_date": "2026-05-25",
        "total_free_days": 4,
        "used_vacation_days": 1,
        "multiplier": 4,
        "holidays": ["Pfingstmontag"]
      },
      "next_packing_list": {
        "id": "pack-1",
        "title": "Mallorca 2027",
        "trip_id": "trip-1",
        "start_date": "2027-07-12",
        "end_date": "2027-07-24",
        "days_until": 195,
        "is_active": false,
        "total_items": 40,
        "packed_items": 10,
        "remaining_items": 30,
        "percent": 25,
        "needs_purchase": 2,
        "unassigned_shared": 3,
        "purchase_items": ["Sonnencreme", "Reiseadapter"],
        "my_total_items": 20,
        "my_packed_items": 6,
        "my_remaining_items": 14,
        "my_percent": 30,
        "my_needs_purchase": 1,
        "my_purchase_items": ["Reiseadapter"]
      }
    }
  ],
  "by_profile": {
    "max_mustermann": { "...": "identisches Objekt wie in profiles[0]" }
  },
  "next_trip_packing": { "...": "wie oben ohne my_*-Felder" },
  "next_packing_list": { "...": "wie oben ohne my_*-Felder" },
  "upcoming_trips": [
    {
      "id": "trip-1",
      "title": "Sommerurlaub Mallorca",
      "start_date": "2027-07-12",
      "end_date": "2027-07-24",
      "days_until": 195,
      "duration_days": 13,
      "type": "Urlaub",
      "status": "Gebucht",
      "location": "Palma de Mallorca, Spanien",
      "profiles": ["Max Mustermann"],
      "is_active": false,
      "packing": { "...": "wie next_trip_packing" }
    }
  ]
}
```

## 9. Beispiele für Integrationen

### `curl`

```bash
curl -H "Authorization: Bearer dein-api-key" \
  "http://<deine-server-ip>:8666/api/v1/summary?include=trips,packing&limit=3"
```

### Homepage (`customapi`-Widget, 1 Request für mehrere Profile)

```yaml
widget:
  type: customapi
  url: http://<deine-server-ip>:8666/api/v1/summary?include=packing
  headers:
    Authorization: "Bearer dein-api-key"
  mappings:
    - field: next_vacation_day_days_until
      label: Nächster Urlaubstag
      suffix: " Tage"
    - field: next_trip_days_until
      label: Nächste Reise
      suffix: " Tage"
    - field: by_profile.max_mustermann.leave_remaining
      label: Rest Max
    - field: next_packing_list.percent
      label: Packliste
      suffix: "%"
```

### Home Assistant (`rest:`-Integration, 1 Abruf für mehrere Sensoren)

```yaml
rest:
  - resource: "http://<deine-server-ip>:8666/api/v1/summary?include=packing"
    scan_interval: 1800
    headers:
      Authorization: "Bearer dein-api-key"
    sensor:
      - name: "Urlaub Nächster Urlaubstag"
        value_template: "{{ value_json.next_vacation_day_days_until }}"
        unit_of_measurement: "Tage"
        json_attributes:
          - next_vacation_day_date
          - next_vacation_day_source
          - next_vacation_day_is_half
      - name: "Urlaub Nächste Reise Countdown"
        value_template: "{{ value_json.next_trip_days_until }}"
        unit_of_measurement: "Tage"
        json_attributes:
          - next_trip_title
          - next_trip_start
          - next_trip_end
          - next_trip_location
      - name: "Urlaub Rest Max"
        value_template: "{{ value_json.by_profile.max_mustermann.leave_remaining }}"
        unit_of_measurement: "Tage"
      - name: "Urlaub Resturlaub Verfallswarnung"
        value_template: "{{ value_json.carryover_at_risk }}"
        unit_of_measurement: "Tage"
        json_attributes:
          - carryover_expiry_date
          - carryover_warning_active
      - name: "Packliste Fortschritt"
        value_template: "{{ value_json.next_packing_list.percent if value_json.next_packing_list else 0 }}"
        unit_of_measurement: "%"
        json_attributes_path: "$.next_packing_list"
        json_attributes:
          - title
          - remaining_items
          - needs_purchase
          - purchase_items
```
