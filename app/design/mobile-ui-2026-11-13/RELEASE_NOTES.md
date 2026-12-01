# 117 – Mobile UI und Steuerung · 13.11.2026

## Stand
Implementiert und im bestehenden Projekt gespeichert, noch NICHT deployed.
Website-ID: e7572107-9625-4ce7-b069-c877b1f7383b.
Bestehender Live-Link: https://117-deine-schicht.higgsfield.app
Er enthält weiterhin die bisherige Fassung.

Ausgangsstand (über Git wiederherstellbar): f43a855863fbabcc030939be6fa82a6c6fd14172

Higgsfield website_status meldete nach den Änderungen weiterhin listed_in_community=true. Die verbundene App bietet kein Unlisting für Websites/Games; die Cinema-Publikationstools gelten nicht für dieses Projekt. Deshalb weder deploy_website noch publish_website aufgerufen. Zuerst muss der bestehende Feed-Eintrag entfernt und der Status erneut geprüft werden. Es wurde keine neue Community-Veröffentlichung veranlasst.

## Änderungen
- 52 px hohe Statusleiste: Einsatz, Ziel, Zeit, Hilfe, Pause.
- Eigener Canvas zwischen Header und Steuerungsdock. Keine Informationsfelder über der Fahrbahn.
- Kurze Meldungen für 1,5 Sekunden im unteren Dock; ausführliche Erklärungen im Briefing/pausierter Hilfe.
- Minimap standardmässig eingeklappt; Schalter blendet sie im Dock ein. Tippen auf die Minimap öffnet den pausierten Stadtplan.
- Grössere Fahrzeugdarstellung (1,22-fache Sprite-Skalierung plus näherer Kameraausschnitt), konstante Zoomstufe, ruhige Kamera mit Sichtvorlauf.
- Joystick gibt Bildschirmrichtung und Tempo vor. Kleine Auslenkung = langsam, grosse Auslenkung = schnell. Loslassen = automatisches Abbremsen. Die zusätzliche Touch-Bremse entfällt.
- Direkte Lenkung und an die Kurve angepasstes Tempo, keine verzögerte seitliche Drift.
- Pointer Capture; sichere Rücksetzung bei Loslassen, Abbruch, Verlassen der Steuerfläche, Fokusverlust und Viewport-Änderung.
- Blaulicht und Karte mit mindestens 44 px hohen Touchflächen. Alle Bedienfelder ausserhalb des Canvas.
- Dynamische Browserhöhe und Safe-Area-Abstände berücksichtigt.
- Deutsch und Französisch aktualisiert. Tastatur: Pfeile/WASD entsprechen Bildschirmrichtung; Leertaste bremst zusätzlich.
- Neue Ranglisten-/Replay-Version v3 für faire Vergleichbarkeit. Alte v2-Daten bleiben erhalten. Persönliche v3-Rekorde starten bei null; Identität, Name, Karriere, Freischaltungen und Einstellungen werden übernommen.

## Tatsächlich geprüft
Headless Chromium mit mobilen Viewports, Touch-Kontext und echten CDP touchStart/touchMove/touchEnd/touchCancel-Ereignissen. Die Spielzustände wurden nur gelesen, nicht zur Erfüllung der Einsätze verändert. Lokaler Static Server; der Start-Token-Endpunkt wurde für diese UI-Tests simuliert. Keine Produktions-Scores geschrieben.

| Ansicht | Freie Spielfläche | Gameplay |
|---|---:|---|
| 390 × 844 | 80,57 % | Komplette Schicht, alle 3 Einsätze gewonnen, 3389 Punkte |
| 320 × 568 | 73,94 % | Komplette Schicht, alle 3 Einsätze gewonnen, 3370 Punkte |
| 430 × 716, Französisch | 77,74 % | Vollständiger Rettungseinsatz gewonnen, 1630 Punkte |
| 390 × 640 | 76,88 % | Laufende Höhenänderung, Input-Rücksetzung und Layout geprüft |

- Alle 5 Trainingsschritte per Touch abgeschlossen.
- Hilfe und Pause stoppen die Spielzeit; Fortsetzen ohne hängenden Input.
- Kartenumschaltung, pausierte Vollkarte, Neustart und Menü geprüft.
- Langsames und schnelles Fahren: 43,71 vs. 235 interne Geschwindigkeits-Einheiten.
- Aus voller Fahrt nach Loslassen innerhalb von 350 ms still; Weg 24,54 Welteinheiten.
- Richtungswechsel um 90 Grad innerhalb von 300 ms geprüft.
- Touch-Abbruch, Verlassen der Steuerfläche und Höhenänderung setzen die Eingabe zurück.
- Keine überlappenden Bedienelemente, kein Dokument-Scrollen in den vier Ansichten; Touchflächen mindestens 44 × 44 px.
- Alle drei aufgezeichneten Fahrten mit der neuen reinen Spiellogik exakt reproduziert: Ergebnis und Fahrzeugzustand identisch.
- Keine Browser-JavaScript-Fehler in diesen Läufen.
- Migration eines bestehenden Profils inklusive erneutem Laden und erhaltener Musik-Einstellung separat geprüft.
- JS-Syntaxprüfungen, TypeScript-Strip-Syntaxprüfung von room.ts/worker.ts und vorhandener check-logic.mjs bestanden. Zusätzliche deterministische Logiktests für alle drei Einstiegsmissionen bestanden.

## Grenzen / vor Live-Freischaltung offen
- Keine Tests auf physischem iPhone oder Android-Gerät, kein Safari/WebKit-Lauf.
- Safe Areas sind implementiert; echte Displayausschnitte und Browserleisten wurden nicht auf Hardware geprüft. Veränderte verfügbare Höhe wurde simuliert.
- Kein vollständiger Produktionsbuild/Typecheck in diesem Sandbox-Image, da Bun und Projekt-Buildabhängigkeiten nicht verfügbar sind. Keine Abhängigkeiten installiert oder Lockfiles verändert.
- Neue v3-Online-Bestenliste noch nicht gegen den deployed Worker in zwei Sitzungen getestet. Der Client-Input-Replay wurde lokal überprüft; serverseitige Integration folgt nach zulässigem Deployment.
- Audio wurde nicht akustisch bewertet; Smartphone-Leistung und subjektives Fahrgefühl benötigen einen Test auf echten Geräten.
- Feed-Eintrag muss entfernt werden, bevor die neue Fassung am bestehenden Kundenlink bereitgestellt werden darf.

## Nachweise
Vorher-Nachher-Bild: https://d2ol7oe51mr4n9.cloudfront.net/user_3JjDpOAFtnbtpW0lE7YJ0GDDCcc/c0b0fb39-eaac-4d8e-99c9-85741d3a7ab9.jpg
Beide Ansichten zeigen den tatsächlichen Browser-Inhalt bei 390 × 844 px; keine Mockups.
Die Screenshots, verification.json und ausgeführten QA-Skripte liegen hier neben diesem Dokument. Die Skripte dokumentieren den Lauf in der Higgsfield-Sandbox (Playwright-Systempfad, Checkout- und QA-Ausgabepfade); zum Wiederholen müssen diese Pfade an die Testumgebung angepasst und der Static Server auf Port 8117 gestartet werden.
