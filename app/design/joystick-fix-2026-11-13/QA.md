# 117 – Joystick-Rand und zweiter Finger

## Korrektur
Die vorige Version setzte die Eingabe zurück, sobald der Finger mehr als 12 px ausserhalb der Steuerfläche lag. Dies wurde vor der Änderung mit einer echten Chromium-Touch-Sequenz reproduziert (before.json).

Der Joystick behält jetzt seinen aktiven Pointer. Auslenkung und Darstellung werden auf den Maximalradius begrenzt; ausserhalb des Kreises bleiben Richtung und Vollgas erhalten. Der Ausgangspunkt bleibt während einer Berührung stabil, auch bei geänderter Browserhöhe. Loslassen, Touch-Abbruch, verlorene Pointer Capture, Pause und Fokusverlust beenden die Eingabe weiterhin zuverlässig.

Zusätzlich wurde das Blaulicht für einen zweiten Touch-Finger korrigiert: Chromium erzeugt dafür nicht zuverlässig einen click-Event. Touch-Taps werden deshalb direkt verarbeitet; ein nachfolgender Kompatibilitäts-Klick wird unterdrückt. Maus und Tastatur behalten ihren bisherigen click-Pfad. Der Joystick-Pointer bleibt dabei unangetastet.

Der Client-Cache wurde auf v10 erhöht. Spiellogik, Highscores und Ranglistenversion v3 sind unverändert.

## Tatsächlich ausgeführte Tests
Lokales Spiel, Headless Chromium mit mobilen Viewports und CDP-Touch-Ereignissen. Freie Fahrt ohne API-Stubs und ohne Produktions-Score-Einträge.

- 320 × 568, 390 × 844 und 430 × 932 px.
- Je 8 Richtungen: langsam beginnen, beschleunigen, deutlich über den sichtbaren Rand ziehen, halten, ausserhalb lenken, nach innen zurückführen und loslassen.
- Insgesamt 24 Richtungsfolgen bestanden. Während des Haltens bleibt Vollgas aktiv; langsame Auslenkung entspricht vor und nach dem Herausziehen 0,148 des maximalen Eingabewerts.
- Zusätzlich tatsächliche Vorwärtsfahrt und Geschwindigkeit auf freier Strasse gemessen, kein Stillstand beim Herausziehen.
- Blaulicht mit zweitem Finger während gehaltener Fahrt: schaltet, erster Finger bleibt aktiv.
- Einzelne Touch-Taps auf Blaulicht schalten genau einmal.
- Berührungen ausserhalb des Joysticks beginnen keine Fahrt.
- TouchCancel, Loslassen, Pause/Fortsetzen und geänderte Viewport-Höhe geprüft.
- Fokusverlust separat per synthetischem blur-Event geprüft; dies ist kein Hardware-Hintergrundtest.
- Keine Browser-JavaScript-Fehler. Client-Syntax und git diff --check bestanden.

Prüfskript: app/scripts/joystick-touch-check.cjs. Es startet seinen eigenen lokalen Static Server; verwendet das bereits installierte Playwright. QA_OUT kann den Ausgabeordner ändern, PLAYWRIGHT_MODULE den vorhandenen Modulpfad. Keine Abhängigkeiten installiert.

Nicht getestet: physische iPhones/Android-Geräte und Safari/WebKit. Bun/Projekt-Buildabhängigkeiten fehlen lokal; der Produktionsbuild erfolgt über die normale Higgsfield-Bereitstellung.

## Veröffentlichung
Bestehendes Projekt e7572107-9625-4ce7-b069-c877b1f7383b und bestehender Link https://117-deine-schicht.higgsfield.app/ bleiben erhalten. Der Feed-Eintrag war bereits entfernt (listed_in_community=false); keine Community-Veröffentlichung veranlassen. Ohne Feed verlangt die Plattform derzeit eine Anmeldung.
