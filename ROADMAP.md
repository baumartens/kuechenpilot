# Küchenpilot – verbindliche Roadmap

## Ziel und Grenzen

Persönliche, ressourcenschonende Küchenzentrale für iPad 5 (2017), iPadOS 16.7.16 und Safari. GitHub Pages und Actions bleiben die Basis; kein eigener Heimserver, vorerst keine iPhone-Synchronisierung. Keine API-Schlüssel oder privaten Daten im öffentlichen Repository.

Das Gesamtprojekt ist nicht abgeschlossen. Jede Phase wird separat umgesetzt und technisch geprüft. Der Nutzer prüft die veröffentlichte Version auf dem echten iPad. Die weitere Reihenfolge richtet sich nach der ausdrücklichen Priorisierung des Nutzers.

## Phase 1 – funktionierende Grundlage

- GitHub Pages und zeitgesteuerte GitHub Actions eingerichtet.
- Open-Meteo für Groß-Zimmern, Deutschlandfunk, Deutsche Welle und SRF angebunden.
- Höchstens drei Nachrichten, auch nach Quellenfilter.
- Letzte erfolgreiche Daten mit unverändertem Zeitstempel bei Ausfällen; Warnungen bei veralteten Daten.
- Vom Nutzer auf dem iPad bestätigt, einschließlich der Begrenzung auf drei Meldungen.

## Phase 2 – App-Design

Implementiert und vom Nutzer auf dem echten iPad erfolgreich geprüft und freigegeben.

- Anthrazit, Holz- und Goldakzente, getrennte abgerundete Kacheln.
- Feste Navigation und eigenständige Ansichten: Morgen, Kochen, Rezepte, Radio.
- Morgen-Dashboard: Wetter und drei Nachrichten aktiv; Müllabholung, Radio und KI-Briefing als ehrliche Platzhalter.
- Große Touchflächen, Quer- und Hochformat, keine externen Fonts oder Frameworks, keine Animationen.
- Bestehender Datenabruf, öffentliches JSON-Schema und Aktualisierungszeitplan bleiben erhalten.
- Geräteabnahme: alle vier Ansichten, Quellenfilter, Aktualisieren, Datenstand-Dialog, beide Orientierungen und Rückkehr aus dem Hintergrund in Safari prüfen.

## Phase 3 – Küchenfunktionen

Implementiert und vom Nutzer auf dem echten iPad 5 vollständig getestet und freigegeben: Morgen-Dashboard, ICS-Import, Radio, Rezeptverwaltung, Kochbegleiter einschließlich Vorlesen sowie alle drei Timer. Phase 4 ist damit zur Entwicklung freigegeben.

1. Müllabholung aus lokal importierten ICS-Dateien; Serien und Ausnahmen, zwei Jahre Vorschau.
2. Radioplayer mit hr1, hr3 und Deutschlandfunk, echten Streams und Start/Stopp.
3. Rezeptverwaltung: anlegen, bearbeiten, löschen, suchen, lokal speichern sowie JSON-Sicherung und Wiederimport.
4. Schritt-für-Schritt-Kochbegleiter.
5. Vorlesen mit der vorhandenen Systemstimme und bis zu drei lokale Timer mit Pause/Fortsetzen.

Abnahme mit echten ICS-Terminen, hörbarem Radio, gespeicherten Rezepten, nachvollziehbaren Kochschritten, Vorlesen und Timer auf dem iPad. Einschränkungen von Safari im Hintergrund ausdrücklich prüfen.

## Phase 4 – Rezeptimport

Bewusst pausiert auf Nutzerwunsch vom 18. November 2026. Keine vollständige Geräteabnahme und keine vollständige Freigabe. Bestehende Rezeptfunktionen bleiben erhalten; automatischer YouTube-/Instagram-Import und Screenshot-Erkennung werden vorerst nicht weiterentwickelt.

- YouTube-/Instagram-Link validieren und öffentliche Metadaten abrufen versuchen. Im Test: YouTube-Titel verfügbar, Videobeschreibungen beider Plattformen im Browser nicht abrufbar. Kein vollständiger automatischer Videoimport zugesagt.
- Verlässlicher Zugangsweg: Rezeptbeschreibung selbst einfügen; lokale Textregeln erkennen Rezeptname, Zutaten, Mengen, Portionen und Schritte. Keine KI und keine erfundenen Ergänzungen; Erkennung hängt vom Textformat ab.
- Bearbeitbare Vorschau mit nummerierten Schritten, Mengenprüfung, fehlenden Angaben und nicht zugeordnetem Text.
- Originalvideo speichern, vorhandene lokale Bibliothek erhalten, gleiche Videolinks vor zusätzlicher Speicherung bestätigen lassen.
- Importierte Rezepte im vorhandenen Kochbegleiter verwenden; Sicherung und Wiederimport bleiben erhalten.
- Plattformgrenzen, technische Tests und möglicher späterer externer Dienst: [PHASE4_TESTS.md](PHASE4_TESTS.md).
- Noch offen: persönlicher iPad-Test und Freigabe; vollständiger automatischer Beschreibungsabruf benötigt eine separat geprüfte zulässige Anbindung und ist derzeit nicht verfügbar.

## Phase 5 – „Dein Morgen. Für dich zusammengefasst.“

Neues Hauptziel laut Nutzerpriorisierung vom 18. November 2026. Zuerst Morgen-Dashboard entwickeln, technisch testen und veröffentlichen; danach Prüfung auf dem echten iPad. Die unvollständige Phase-4-Abnahme blockiert diesen ausdrücklich beauftragten Dashboard-Umbau nicht. E-Mail-/Kalenderzugriff, externe Dienste, Kosten und KI-Sprachdienst bleiben bis zur gesonderten Abstimmung und Freigabe unverbunden.

### Aktueller Schritt – dynamisches Morgen-Dashboard

- Zweispaltiges Tablet-Dashboard auch im Hochformat, wechselnde Breiten 60/40 und 40/60, inhaltsabhängige Kachelhöhen.
- Oben links Müll/Aufgaben bei Abholung heute oder morgen, sonst persönlicher Start; persönliche Termine stets oben rechts. Danach Radio und Start bzw. Müll, anschließend E-Mails und Wetter, zuletzt Nachrichten über volle Breite.
- Priorität einmal beim Laden bestimmen; keine Positionswechsel durch Timer, Kalenderaktualisierungen oder Ansichtswechsel. Neu laden übernimmt eine geänderte Priorität. Keine Animationen.
- Vorhandene lokale ICS-Daten weiterverwenden; schwarze, blaue, braune und gelbe Mülltonnensymbole, mehrere Abholarten sichtbar. Vortag: „Heute Abend rausstellen!“, Abholtag: „Abholung heute“.
- Unverbundene Konten ehrlich kennzeichnen; keine erfundenen Anzahlen oder Termine.
- Sichtbarer Button „Morgenbriefing starten“, bis zur Umsetzung deaktiviert und erklärt. Spätere Sprechreihenfolge entspricht der Dashboard-Priorität.
- Anthrazit-Holz-Gold-Design, iPad 5/Safari, bestehende Küchenfunktionen erhalten.
- Bisherige Morgenansicht laut Nutzer auf iPad funktionsfähig. Die dynamische zweispaltige Anordnung wurde am 19. November 2026 vom Nutzer auf dem iPad bestätigt und bleibt unverändert. Anbindungsprüfung: [MORGEN_TESTS.md](MORGEN_TESTS.md).

### Persönliches KI-Morgenbriefing

- Persönliches Morgenbriefing mit freundlicher, natürlicher Ansprache und hochwertiger Sprachwiedergabe.
- Mehrere Nachrichtenquellen mit Quellenbezug zusammenfassen.
- E-Mails, persönliche Termine und bestehende Müllabholtermine integrieren.
- Interaktive Gespräche und Rückfragen ermöglichen, etwa „Welche Termine habe ich morgen?“

### E-Mail-Check

- Neue E-Mails über eine sichere, ausschließlich lesende Kontoverbindung prüfen.
- Wichtige und handlungsrelevante Nachrichten erkennen und kurz zusammenfassen.
- Verständlich zurückmelden, wenn keine wichtigen neuen E-Mails vorliegen; einen fehlgeschlagenen Abruf klar davon unterscheiden.
- Niemals E-Mails automatisch versenden, verändern, löschen oder als gelesen markieren.

### Persönliche Termine – Google Kalender, Entscheidung vom 22. November 2026

- Aktueller und einziger Entwicklungsschwerpunkt: bestehende Web-App mit offizieller Google Calendar API. Termine werden weiterhin in Apple Kalender angelegt, dort aber im Google-Hauptkalender gespeichert und zu Google synchronisiert.
- Der persönliche Kurzbefehle-/JSON-Import ist verworfen und aus der sichtbaren Bedienung entfernt. Sein lokaler Datenbestand bleibt unverändert. Der Müll-ICS-Import bleibt aktiv und separat.
- Der native Xcode-/EventKit-Prototyp ist archiviert, nicht auf dem iPad abgenommen und wird nicht weiterentwickelt. Keine native App, keine wöchentlichen Installationen.
- Kalenderkachel und zweispaltiges bestätigtes Dashboard bleiben erhalten. Heute/Morgen/nächste sieben Tage, Titel, Uhrzeit, Ganztag, Ort, Hinweise und nächster Termin.
- Vorbereitet: Google Identity Services Token-Modell, ausschließlich `calendar.events.readonly`, zunächst Google-Hauptkalender. Token und Google-Termine nur im Arbeitsspeicher; kein Client-Secret, keine private Datenveröffentlichung.
- Automatischer Abruf bei gültiger Sitzung, etwa alle zwei Minuten und bei Rückkehr. Nach Ablauf oder Neuladen ist ein neuer Nutzerklick erforderlich. Das Oberziel „morgens ohne jeden Klick automatisch verbunden“ ist damit noch nicht erfüllt. Ein sicherer Backend-Dienst wäre eine gesondert abzustimmende Alternative, wird derzeit nicht eingerichtet.
- Persönliche OAuth-Konfiguration und echter Google-/iPad-Test stehen aus. Keine erfolgreiche Anmeldung oder Safari-16-Kompatibilität der Google-Bibliothek behaupten. Anleitung: GOOGLE_KALENDER.html; Prüfstand: GOOGLE_TESTS.md.
- Keine Cloud-Abrechnung, kostenpflichtigen Dienste oder Kontingenterhöhungen. Ab 23. November 2026: zentrale OAuth-App mit Audience External, zunächst Testing und dem Betreiber als Testnutzer. Personal-Modus ist für die Mehrnutzer-Vision verworfen. Spätere Produktionsfreigabe und Verifizierung separat prüfen.
- Vorhandene iCloud-Termine bleiben unverändert. Eine optionale einmalige Übernahme erfordert bewusste Auswahl durch den Nutzer.
- Gmail, natürlicher KI-Sprachassistent und Rezeptimport bleiben zurückgestellt.

### Weitere Terminfunktionen

- Termine für heute, morgen und die nächsten sieben Tage abrufen.
- Uhrzeit und Bezeichnung anzeigen und im Morgenbriefing an bevorstehende Termine erinnern.
- Bestehende Müllabholtermine weiterhin berücksichtigen.

### Privatsphäre und Freigabe

- Auf dem gemeinsam genutzten iPad private E-Mail-Inhalte nur nach ausdrücklicher Freigabe vorlesen; keine automatische Sprachausgabe dieser Inhalte.
- Vor einer Kontoverbindung Berechtigungen, Zugriffsschutz auf dem gemeinsam genutzten Gerät, Datenübertragung, Speicherung, Widerruf und Dienstkosten prüfen und abstimmen.
- Keine privaten Zugangsdaten, Zugriffstoken, E-Mail-Inhalte oder persönlichen Kalenderdaten in GitHub Pages, öffentlichen Build-Artefakten oder im Repository speichern.
- Falls ein externer Dienst benötigt wird, Geheimnisse ausschließlich sicher serverseitig verwalten; minimale, lesende Berechtigungen verwenden.

Diese Anforderungen ersetzen die frühere Einordnung von E-Mail und persönlichen Kalendern als erst nach Phase 5 folgende optionale Funktionen. Sie sind Bestandteil der verbindlichen Phase 5, wobei aktuell ausschließlich die persönliche Google-Kalenderanbindung weiterentwickelt wird.

## Architektur für spätere Phasen

- Der Ansichtscontroller und die Darstellung bleiben vom öffentlichen Datenabruf getrennt.
- `data.json` enthält ausschließlich öffentliche Wetter- und Nachrichtendaten. Persönliche Termine und Rezepte gehören nicht in diese Datei oder das öffentliche Repository.
- Für Phase 3 zunächst lokale Speicherung auf dem iPad vorsehen, mit späterer Export-/Sicherungsmöglichkeit. Noch keine Synchronisierung implementiert.
- KI- und Plattformzugriffe können einen sicheren externen Dienst erfordern. Schlüssel ausschließlich serverseitig in dessen Secret-Verwaltung; Authentifizierung, begrenzte Berechtigungen, Ratenlimits und minimale Datenübertragung vor Einführung festlegen.
- Der Browser ruft später nur die definierte Schnittstelle auf. Ein Platzhalter oder kommentierter Architekturhinweis ist noch keine implementierte Dienstanbindung.
- Keine neuen Cloud-Kosten oder Kontoverbindungen ohne konkreten Bedarf und Abstimmung.

## Produktvision für Freunde und Bekannte – verbindlich seit 23. November 2026

Priorität bleibt die funktionierende Google-Kalenderanbindung auf dem eigenen iPad; keine vollständige Mehrnutzerfreigabe behaupten. Das bestätigte Dashboard und sämtliche Küchenfunktionen bleiben unverändert.

- Eine zentrale Google-OAuth-Anwendung und öffentliche Client-ID für Küchenpilot. Jeder Nutzer verbindet sein eigenes Google-Konto auf seinem Gerät; keine eigene Cloud-Einrichtung je Nutzer.
- Später einfacher Bereich „Einstellungen“ mit „Google Kalender verbinden“, „Verbindung trennen“, eindeutig erkennbarer aktiver Kontoidentität und Auswahl der anzuzeigenden Kalender. Diese Erweiterung ist geplant, noch nicht umgesetzt. Die bestehende Terminkachel bleibt bestehen.
- Ausschließlich lesende Berechtigungen. Kalenderauswahl ist zunächst eine Filterung in der App, keine von Google erzwungene Begrenzung des OAuth-Scopes auf einzelne Kalender. Zusätzliche Scopes nur bei tatsächlichem Bedarf erklären und anfordern.
- Keine zentrale Sammlung privater Kalenderdaten, keine Kontendatenbank auf Vorrat. Token und Termine gehören nur zur jeweiligen Sitzung, nicht in öffentliche Dateien oder gemeinsamen persistenten Browser-Speicher.
- Kontowechsel: vorherige Anzeige sofort leeren, laufende Abrufe abbrechen und verspätete Antworten verwerfen. Auf gemeinsam genutzten Geräten ist eine offene Sitzung kein persönlicher Zugriffsschutz; vor Weitergabe trennen. Lokale Rezepte, Müllkalender und Einstellungen bleiben derzeit geräte-/browserbezogen, nicht automatisch kontogetrennt.
- Vor Freigabe an Freunde: Mehrkonto-/Mehrtab-Tests, Widerruf, Tokenablauf, leere/abgelehnte Berechtigungen, Kalenderauswahl, sichtbare Kontozuordnung und Safari-Gerätetest. Details in [GOOGLE_ARCHITEKTUR.md](GOOGLE_ARCHITEKTUR.md).
- Google External/Testing für die Erprobung; reguläre Veröffentlichung mit Prüfung sensibler Scopes, Datenschutzinformationen, Domainnachweisen und dokumentierten Richtlinienanforderungen. Keine Verifizierung oder Veröffentlichung im Google-Konto ohne konkrete Abstimmung vornehmen.
- Gmail, Standort, Müllkalender je Nutzer und weitere persönliche Einstellungen bleiben spätere optionale Schritte. Kein Backend oder kostenpflichtiger Dienst wird hierfür vorsorglich eingerichtet.
