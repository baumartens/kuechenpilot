# Google-Kalender – Prüfstand 25. November 2026

## Umsetzung und Abgrenzung

Vorbereitung der offiziellen Google Calendar API in der vorhandenen Kachel. Öffentliche Client-ID noch leer; dadurch kein Google-Skript, kein Anmeldefenster und kein API-Aufruf. Die Schaltfläche erklärt den noch fehlenden Einrichtungsschritt. Persönliche OAuth-Konfiguration, echter Kontozugriff und iPad-Abnahme sind **offen**.

## Tatsächlich geprüft

- 47 JavaScript-Tests erfolgreich: bestehende ICS-/Rezept-/Timer-/Morgen-/Termintests sowie 18 neue Google-Tests.
- 4 Python-Tests für öffentliche Wetter-/Nachrichten-Daten und Ausfallbehandlung erfolgreich.
- Neue Tests mit simulierten API-Antworten: reine Leseanfragen an den Hauptkalender, Scope-Prüfung, vollständige Seitennavigation, leere Kalender, abgesagte/unvollständige Termine, mehrtägige Termine, Ablauf/401, 403/429/Netzwerkfehler, Wartezeiten, parallele Abrufe, Trennung und Kontowechsel während laufendem Abruf. Keine realen Google-Kalenderdaten verwendet.
- UI-Code ohne Client-ID in isolierter Testumgebung ausgeführt: Verbinden zeigt Einrichtungshinweis, null Google-/Netzwerkaufrufe, null Zugriffe auf bestehenden lokalen Speicher.
- Lokale Browser-Vorschau: Kalenderkachel ehrlich unverbunden, Schaltfläche zeigt Einrichtungshinweis; kein Google-Anmeldefenster. Ansichten Morgen, Rezepte, Kochen und Radio aufgerufen. Keine erfassten JavaScript-Fehler.
- Browser-Größen 768 × 1024 und 1024 × 768: zwei Spalten, wechselnde Breiten, kein horizontaler Seitenüberlauf. Dies ist ein Größen-Test am Desktop, **kein Safari-/iPad-Gerätetest**.
- Stylesheet, Küchenlogik, ICS-Worker, Rezeptimporte und öffentliche Datenlogik unverändert. Am öffentlichen Abrufskript ausschließlich die Liste der zu veröffentlichenden statischen Dateien ergänzt/angepasst.
- Keine Speicherung von Google-Token oder Google-Terminen in persistentem Browserspeicher; alter persönlicher Importspeicher wird weder gelesen noch gelöscht. Keine Zugangsdaten oder echten Termine in Testdateien.

Die lokale Vorschau verwendet ältere öffentliche Beispieldaten und zeigte deren Veraltungswarnung korrekt. Hörbares Radio, Vorlesen, echte iPad-Timeralarme und Google-Anmeldung wurden in dieser Runde nicht erneut am Gerät geprüft. Für die bisherigen Küchenfunktionen gilt die vorhandene Nutzerabnahme plus Regressionstests, keine neue vollständige Geräteabnahme.

## Noch zu prüfen, sobald der Nutzer den OAuth-Client eingerichtet hat

- Autorisierter Ursprung, Personal-Modus bzw. eigener Testnutzer, aktivierte API, tatsächlicher Scope.
- Google-Popup auf Safari/iPadOS 16.7.16, Kontoauswahl, erteilte/abgelehnte Berechtigung, Popup-Abbruch.
- Tatsächliche Termine aus der Apple-App im Google-Hauptkalender; Apple→Google-Synchronisierung, Zeitzonen, Serien, Ausnahmen und Hinweise.
- Automatischer Abruf in geöffneter Sitzung und nach Vordergrundwechsel; Ablauf und erneute Verbindung.
- Neue Seite ohne Token; Trennung/Widerruf; Internetunterbrechung.
- Beide iPad-Ausrichtungen mit real gefüllter Kachel und weiterhin vorhandenen lokalen Küchen-Daten.

**Nicht erreicht:** verlässlich dauerhaft angemeldet bleiben ohne Nutzerklick. Das GIS-Token-Modell verlangt nach Ablauf erneut eine Nutzeraktion. Keine Backend-Einrichtung oder Kostenfreigabe erfolgt.

## Wiederholen

```sh
TZ=Europe/Berlin node --test test_*.cjs
python3 -m unittest -v test_fetch.py
```

## Erneute Prüfung am 25. November 2026

47 JavaScript- und 4 Python-Tests erneut erfolgreich. Zusätzlich geprüft: SDK-Initialisierungsfehler, Popup-Abbruch, verspätete Freigabe nach Trennung, tokenfreies Trennsignal zwischen Tabs, lokale Trennung trotz Widerruffehler und ungültige Tokenantworten. BroadcastChannel wird nur bei Verfügbarkeit genutzt; echte Mehrtab- und Safari-iPad-Tests bleiben offen. Die zuletzt geplante Safari-Prüfung am Mac wurde vom Nutzer beendet und zählt nicht als bestanden.

GitHub-Plugin: Lesezugriff erfolgreich, Schreibversuch über Git Trees API weiterhin HTTP 403 „Resource not accessible by integration“. Browserkonto baumartens: Upload und direktes Commit nach main verfügbar. Kein Google-OAuth-Client eingerichtet; Konfiguration bleibt leer.
