# Küchenpilot

Persönliche Küchen-Web-App für iPad 5 (2017), iPadOS 16.7.16 und Safari.

**Live:** https://baumartens.github.io/kuechenpilot/

## Stand

Phase 3 ist auf dem echten iPad freigegeben. Phase 4 ist bewusst pausiert und nicht vollständig abgenommen. Neues Hauptziel ist der persönliche Morgenassistent: Das Morgen-Dashboard zeigt alle sieben Widgets in zwei unabhängig wachsenden Spalten. Im Standardlayout stehen die persönlichen Termine oben rechts. Links steht bei bevorstehender Müllabholung „Deine Aufgaben“, sonst der persönliche Start. Persönliche Termine werden künftig über den Google-Hauptkalender gelesen, während Apple Kalender auf dem iPad die gewohnte Eingabe-App bleibt. Die Anbindung ist vorbereitet, aber ohne zentrale OAuth-Client-ID noch nicht verbunden. Echte Anmeldung und iPad-Test stehen aus. Der bisherige persönliche Dateiimport und die native Xcode-Alternative wurden verworfen; gespeicherte Daten bleiben erhalten. Gmail und KI-Briefing bleiben zurückgestellt.

Die vollständige Reihenfolge steht in [ROADMAP.md](ROADMAP.md), die Prüfprotokolle in [PHASE3_TESTS.md](PHASE3_TESTS.md) und [PHASE4_TESTS.md](PHASE4_TESTS.md).

- **Morgen:** bestehendes Wetter und maximal drei Nachrichten; nächste Abholtermine aus einer lokal importierten ICS-Datei.
- **Rezepte:** eigene Rezepte anlegen, bearbeiten, löschen, suchen, sichern und wieder importieren.
- **Rezeptimport:** Videolink versuchen oder Beschreibung einfügen, erkannte Felder prüfen/bearbeiten und lokal speichern. Im Test liefert YouTube einen Titel; vollständige Beschreibungen von YouTube und Instagram sind im Browser nicht abrufbar. Die lokale Texterkennung benötigt keinen externen Dienst.
- **Kochen:** gespeicherte Schritte, Zutatenliste, Systemstimme zum Vorlesen und bis zu drei Timer.
- **Radio:** hr1, hr3 und Deutschlandfunk. Start/Stopp und Senderwechsel; kein Autoplay.
- **KI-Briefing:** weiterhin ehrlich als Phase 5 gekennzeichnet.

Müllkalenderdateien werden direkt auf dem iPad ausgewählt und nicht hochgeladen. Rezepte, Mülltermine und Timer liegen im lokalen Safari-Speicher. Google-Termine und Zugriffstoken bleiben ausschließlich im Arbeitsspeicher der Sitzung. Beim Löschen der Websitedaten gehen sie verloren: Rezepte als JSON sichern, ursprüngliche ICS-Datei aufbewahren. Es gibt keine Synchronisierung und keine garantierte Offline-App.

Timer berechnen ihre Restzeit aus einem gespeicherten Endzeitpunkt. **Safari offen lassen; bei Bildschirmsperre oder im Hintergrund ist kein zuverlässiger Alarm garantiert.** Nach einem Neuladen „Alarmton testen / aktivieren“ antippen. Vorlesen nutzt die vom Gerät bereitgestellten Stimmen; die hochwertige KI-Stimme gehört erst zu Phase 5.

## Widgets anordnen

In „Morgen“ auf **Layout bearbeiten** tippen. Mit **Ziehen** eine Kachel innerhalb ihrer Spalte oder in die andere Spalte verschieben. Die Pfeiltasten an jeder Kachel bieten dieselben Möglichkeiten per Antippen. Änderungen werden sofort in diesem Browser gespeichert. **Standardlayout** stellt die automatische Anordnung wieder her. **Fertig** schließt den Bearbeitungsmodus.

## Technik

Keine Frameworks, externen Schriftarten oder Bilddownloads. Die App verwendet HTML, CSS, Inline-SVG und einfaches JavaScript. `index.html` enthält die App-Hülle, die vier Ansichten, den Ansichtscontroller und die Darstellung der öffentlichen Daten. Die Navigation verwendet URL-Fragmente; Browser-Zurück und direktes Öffnen einer Ansicht funktionieren ohne Server-Routing.

`fetch_data.py` ruft die öffentlichen Quellen serverseitig ab. GitHub Actions veröffentlicht ausschließlich `public/`, mit einer festen Liste der App-Dateien und `data.json`. Wetter-/RSS-Logik, Zeitplan und Ausfallbehandlung bleiben unverändert.

Der Zeitplan läuft zur Minute 17 und 47 jeder Stunde (UTC). GitHub kann Läufe verzögern und nach 60 Tagen ohne Repository-Aktivität deaktivieren. Unter Actions lässt sich der Workflow manuell starten oder wieder aktivieren. Die Aktualisieren-Taste lädt den veröffentlichten Stand, sie startet keinen neuen Workflow.

Jede Quelle behält einen eigenen Erfolgszeitpunkt. Bei Fehlern bleiben ihre vorherigen Daten erhalten, sofern der vorherige veröffentlichte Stand erreichbar ist. Die Oberfläche kennzeichnet fehlerhafte oder ältere Abrufe. Der Browser speichert zusätzlich den letzten geladenen Stand; ein vollständig offline gestarteter Besuch wird nicht garantiert.

Öffentliche Daten, lokale persönliche Daten und spätere KI-Dienste bleiben getrennt. Persönliche Kalender, Rezepte und API-Schlüssel gehören niemals in das öffentliche Repository oder `data.json`. Architekturvorgaben für zukünftige sichere externe Dienste stehen in der Roadmap.

## Lokal prüfen

Python 3.9 oder neuer und Node.js 18 oder neuer; keine zusätzlich zu installierenden Pakete:

```sh
TZ=Europe/Berlin node --test test_kitchen.cjs test_import.cjs test_morning.cjs test_appointments.cjs test_google_calendar.cjs
python3 -m unittest -v test_fetch.py
python3 fetch_data.py
python3 -m http.server 8765 --bind 127.0.0.1 --directory public
```

Danach `http://127.0.0.1:8765` öffnen. Nach Änderungen die geänderten App-Dateien nach `public/` kopieren oder den Abruf ausführen. Im Browser neu laden.

## Quellen

Wetter: [Open-Meteo](https://open-meteo.com/), CC BY 4.0; modellbasierte Werte. Nachrichten: die offiziellen RSS-Feeds von Deutschlandfunk, Deutsche Welle und SRF, nur Schlagzeilen und Links. Noch keine KI-Zusammenfassung.

## Lokale Kalenderbibliothek

`ical.min.js`: unveränderte ES5-Distribution von [ICAL.js 2.2.1](https://github.com/kewisch/ical.js/tree/v2.2.1), MPL-2.0, siehe [ICAL-LICENSE.txt](ICAL-LICENSE.txt). Der zugehörige Quellcode ist über den Versionslink verfügbar. Kein CDN zur Laufzeit. Die Bibliothek wird nur beim ICS-Import in einem Worker geladen; maximal 1 MB Eingabe, begrenzte Expansion und 8 Sekunden Zeitlimit. Angezeigt wird der im Kalender angegebene Tag, keine Uhrzeit. Der gesamte Abfallkalender wird übernommen, ohne automatische Filterung auf Müllarten.

Radioadressen laut [hr3](https://www.hr3.de/service/faq-zu-hr3de-v1,hilfe-124.html), [hr1-Livestream](https://www.hr3.de/service/livestream-v1,livestream-114.html) und [Deutschlandfunk](https://www.deutschlandfunk.de/livestream-100.html).

Aktuelle Dashboard-Prüfung und Anbindungsvorschlag: [MORGEN_TESTS.md](MORGEN_TESTS.md).

## Persönliche Termine über Google Kalender

[Einrichtung und Datenschutz](https://baumartens.github.io/kuechenpilot/GOOGLE_KALENDER.html) · [Prüfprotokoll](GOOGLE_TESTS.md).

`google-calendar-config.js` enthält ausschließlich die öffentliche OAuth-Client-ID, zunächst leer. Niemals ein Client-Secret oder Zugriffstoken eintragen. `google-calendar.js` kapselt lesende Abrufe, Ablauf, Fehler, Wartezeiten und Abbruch. `appointments-ui.js` verbindet Google Identity Services erst auf Nutzerklick mit der bestehenden Terminkachel. Das frühere Speicherfeld `kuechenpilot-appointments-v1` wird weder gelesen noch gelöscht. Der veraltete Kurzbefehle-Leitfaden bleibt nur als historischer Repository-Stand, nicht im veröffentlichten Build.

Wichtig: Während gültiger Anmeldung automatische Aktualisierung; nach Tokenablauf oder Neuladen erneuter Klick erforderlich. Keine dauerhafte Hintergrundanmeldung zugesagt. Google-Hauptkalender auf dem iPad erst einrichten; iCloud-Termine bleiben unberührt. Kein zusätzlicher Server und keine aktivierte Cloud-Abrechnung.

## Erweiterte Produktvision

Küchenpilot soll später auch Freunden und Bekannten dienen. Eine zentrale External-OAuth-App verbindet jeweils das eigene Google-Konto; Nutzer müssen kein Cloud-Projekt anlegen. Zunächst wird ausschließlich der eigene iPad-Zugang fertiggestellt. Einstellungsbereich, sichtbare Kontozuordnung und Kalenderauswahl sind nächste Ausbauschritte, keine bereits freigegebenen Funktionen. Die bisherige Personal-Modus-Empfehlung ist ersetzt. Architektur und Veröffentlichungsbedingungen: [GOOGLE_ARCHITEKTUR.md](GOOGLE_ARCHITEKTUR.md).
