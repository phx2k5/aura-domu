# Reiter „Personen“ (Deutsch)

Dieser Fork baut auf [krystianokris/aura-domu](https://github.com/krystianokris/aura-domu) auf (MIT-Lizenz, Originalautor krystianokris) und ergänzt den optionalen Reiter **Personen**. Polnische Beschreibung: [README.pl.md](../README.pl.md#osoby).

Oben steht „Zu Hause 2/6“, darunter ein Chip „Zuhause: …“ (nur wenn jemand da ist) und ein gedämpfter Chip „Unterwegs: …“. Lange Listen werden gekürzt („Anna, Ben +4“).

Darunter zeigt der Reiter **Personen** pro Person eine Karte mit

- Name und Profilbild aus Home Assistant,
- Zone (*Zuhause*, *Abwesend* oder Name der Zone), optional mit Uhrzeit (`persons_since: true`),
- **Handy-Akku** in Prozent, mit Hinweis „Lädt“ und roter Markierung bei niedrigem Stand,
- **aktuellem Standort** direkt unter dem Akku: in einer HA-Zone (Zuhause, Arbeit, Schule …) deren Name, sonst PLZ und Ort, darunter die Straße (ein Tipp öffnet die Karte),
- optional **Gesundheitswerten** wie Herzfrequenz, SpO₂ oder Schritte.

Ein Tipp auf eine Zeile öffnet den passenden Home-Assistant-Dialog (bei der Person mit Karte).

## Voraussetzungen

1. Für jede Person gibt es eine Entität `person.*` (Einstellungen → Personen) und ihr ist das Handy als Tracker zugeordnet.
2. In der **Home Assistant Companion-App** (Android: Einstellungen → Companion-App → Sensoren verwalten) diese Sensoren aktivieren:
   - **Akkustand** (`sensor.<handy>_battery_level`)
   - **Akkustatus** (`sensor.<handy>_battery_state`), für den Hinweis „Lädt“
   - **Geocodierter Standort** (`sensor.<handy>_geocoded_location`)
3. Für Gesundheitswerte auf dem Pixel die **Health-Connect-Sensoren** der App aktivieren (z. B. Herzfrequenz, Sauerstoffsättigung, Schritte) oder andere Sensoren verwenden. Diese werden nur angezeigt, wenn sie in der Konfiguration stehen.

## Auto-Erkennung

Ohne Konfiguration nimmt Aura alle `person.*` (bzw. die Liste `people` oder die Auswahl unter Einstellungen). Für jede Person folgt sie den `device_trackers`, bevorzugt den Tracker der Companion-App, sucht im Geräteregister die Sensoren desselben Handys (`…_battery_level`, `…_battery_state`, `…_geocoded_location`) und greift sonst auf die Namen `sensor.<tracker>_…` bzw. das Attribut `battery_level` des Trackers zurück. Der Reiter erscheint nur, wenn es Personen gibt.

## Konfiguration (YAML der Karte)

```yaml
type: custom:aura-domu
persons:
  - entity: person.sebastian
    name: Sebastian                                   # optional
    battery: sensor.pixel_9_battery_level             # optional, false = ausblenden
    battery_state: sensor.pixel_9_battery_state       # optional
    location: sensor.pixel_9_geocoded_location        # optional, false = ausblenden
    health:                                           # optional
      - entity: sensor.pixel_9_heart_rate
        name: Herzfrequenz
      - entity: sensor.pixel_9_oxygen_saturation
        name: SpO₂
      - entity: sensor.pixel_9_daily_steps
        name: Schritte
        icon: steps        # Aura-Symbol (heart, steps, water, moon, fire, …) oder mdi:…
        unit: Schritte     # optional, überschreibt die Einheit
  - person.partnerin      # Kurzform: alles automatisch
```

- Ohne `persons:` wird alles automatisch erkannt.
- `persons_since: true` zeigt auf den Karten zusätzlich, seit wann jemand in der Zone ist („Abwesend seit 08:25“). Standardmäßig aus.
- `persons_header:` steuert den Kopfbereich: `auto` (Standard: „Zu Hause 2/6“, darunter „Zuhause: …“ (nur wenn jemand da ist) und gedämpft „Unterwegs: …“, bei vielen gekürzt wie „Anna, Ben +4“), `summary` (nur die Zahl) oder `none` (kein Bild oben). Das Zahnrad neben dem Titel hat pro Gerät Vorrang.
- `persons: false` schaltet den Reiter ab, `hidden_tabs: [persons]` blendet ihn aus (pro Gerät auch unter Einstellungen → Reiter im Menü).
- Die tatsächlichen Entitäts-IDs findest du unter Einstellungen → Geräte & Dienste → Mobile App → dein Handy.

## Statt des Originals einbinden

1. `dist/aura-domu.js` aus diesem Fork nach `/config/www/aura-domu.js` kopieren (z. B. mit dem File-Editor- oder Samba-Add-on).
2. Einstellungen → Dashboards → ⋮ → Ressourcen: vorhandenen Eintrag des Originals (`/hacsfiles/aura-domu/…` oder `/local/aura-domu.js`) bearbeiten bzw. entfernen und `/local/aura-domu.js?v=0.19.2-personen6` als **JavaScript-Modul** eintragen. Bei jeder neuen Version die Zahl hinter `?v=` ändern.
3. Falls das Original über den Marketplace (früher HACS) installiert ist: dort entfernen oder nicht mehr aktualisieren, sonst sind zwei Versionen geladen.
4. Browser bzw. App neu laden (in der Companion-App: Einstellungen → Companion-App → Frontend-Cache leeren).
