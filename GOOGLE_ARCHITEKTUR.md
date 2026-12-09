# Google-Kalender: Architektur für mehrere Nutzer

Entscheidung vom 23. November 2026. Vorbereitung im bestehenden Repository; kein neues Hosting, keine Kontendatenbank, keine Kostenaktivierung. Vorrang hat der echte Test auf dem eigenen iPad 5. Dashboard und Küchenmodule bleiben erhalten.

## Eine Anwendung, getrennte Sitzungen

Die öffentliche Client-ID bezeichnet Küchenpilot, nicht eine Person. Ein Betreiber richtet das zentrale Google-Projekt und den OAuth-Webclient ein. Besucher wählen ihr eigenes Konto im Google-Fenster. Die Client-ID darf veröffentlicht werden; Client-Secrets und Token niemals.

`google-calendar.js` enthält bereits eine Sitzungskapsel mit einem Token im Arbeitsspeicher und direkt authentifizierten GET-Anfragen an Google. `primary` bezeichnet den Hauptkalender des jeweils angemeldeten Kontos, keine fest eingebaute Betreiberadresse. Die Darstellung ist davon in `appointments-ui.js` getrennt. Deshalb erfordert die spätere Erweiterung keine Neuentwicklung der Küchen-App.

Bei Trennung oder neuer Anmeldung werden Daten gelöscht und laufende Abrufe ungültig. Versionsnummern verhindern, dass eine verspätete Antwort des vorherigen Kontos wieder erscheint; dafür existieren simulierte Tests. Es gibt keinen Kalender-Cache in Local Storage, Session Storage oder auf GitHub und keine gemeinsame serverseitige Datensammlung.

Grenzen: Andere Personen am selben entsperrten Gerät können eine offene Sitzung sehen. Tabs haben getrennte Arbeitsspeicher; Ein tokenfreies BroadcastChannel-Signal leert beim Trennen oder Start einer neuen Anmeldung auch andere geöffnete Küchenpilot-Tabs, sofern der Browser die Schnittstelle unterstützt. Dies wurde simuliert geprüft; ein echter Mehrtab-Gerätetest steht aus. Der Google-Widerruf wirkt spätestens beim nächsten abgewiesenen Abruf, nicht sofort auf bereits dargestellte Inhalte. Vor Mehrnutzerfreigabe ist das Trennsignal zwischen Tabs auf den Zielgeräten zu prüfen, einschließlich Browsern ohne diese Schnittstelle. Keine automatische Kontowahl ohne sichtbare Zuordnung und kein automatisches Umschalten bestehender lokaler Küchendaten.

Die bisherigen Rezepte, Mülltermine und Einstellungen sind geräte-/browserbezogen. Sie sind keine getrennten Benutzerprofile. Bestehende Daten bleiben erhalten; eine spätere Profiltrennung benötigt bewusste Zuordnung und Migration, nicht das Umbenennen oder Löschen bestehender Speicherfelder.

## Einstellungen als nächster Ausbau

Ein kleiner Dialog „Einstellungen“ kann an die vorhandene App-Hülle angebunden werden, ohne das Dashboard umzustellen. Er enthält Verbinden, Trennen, Verbindungsstatus und eine klar sichtbare Kontoidentität. Für die Identität ist eine geprüfte Google-Identitätsantwort erforderlich; nicht aus Kalendertiteln ableiten. Falls dafür `openid`/`email` benötigt werden, die zusätzlichen Berechtigungen erst beim Ausbau transparent ergänzen.

Zunächst bleibt der Hauptkalender aktiv. Später kann ein separater Kalenderlisten-Adapter mit `calendar.calendarlist.readonly` eine Auswahl anbieten. Anschließend werden nur gewählte Kalender abgefragt. Auswahl und Antwortdaten sind an die aktuelle Identität zu binden und bei Kontowechsel zu verwerfen. Erst mit belastbarer Identität über eine dauerhafte kontogebundene Auswahl nachdenken; keine E-Mail als frei übernehmbaren Vertrauensnachweis verwenden.

**Berechtigungsgrenze:** `calendar.events.readonly` erlaubt das Lesen von Ereignissen in den Kalendern, auf die das Konto Zugriff hat. Google bietet mit diesem Scope keine einzelne Kalenderauswahl als Sicherheitsgrenze. Eine Auswahl in Küchenpilot beschränkt unser Abrufverhalten, nicht den technisch erteilten Scope. Diese Unterscheidung muss die Einwilligung erklären. Keine Schreibberechtigungen, ACL-Änderungen oder Kalenderveröffentlichung.

## Google-Projekt und Veröffentlichung

Eine zentrale Anwendung mit Audience **External** wählen. Zunächst **Testing** und das Betreiberkonto als Testnutzer; danach ausgewählte Freunde hinzufügen. Laut Google: höchstens 100 Testnutzer und siebentägiger Ablauf ihrer Kalender-Autorisierung. Das ist vom deutlich kürzeren Ablauf der Browser-Zugriffstoken zu unterscheiden. Personal ist auf den Ersteller beschränkt und nicht später umstellbar. Falls schon ein solches Projekt existiert, ein separates External-Projekt anlegen, ohne das vorhandene vorsorglich zu löschen.

Quelle: [Google – Zielgruppen, Personal und Testing](https://support.google.com/cloud/answer/15549945?hl=en).

Lesen von Kalenderereignissen zählt zu sensiblen Scopes. Für reguläre externe Verbreitung eine Google-Verifizierung einplanen, sofern keine konkret geprüfte Ausnahme greift. Benötigt werden insbesondere korrekte App- und Kontaktangaben, öffentlich erreichbare Homepage/Datenschutzinformationen, Nachweis der verwendeten Domains, Begründung minimaler Scopes und eine Demonstration des Einwilligungsablaufs. Die Umstellung auf „In production“ ersetzt diese Prüfung nicht. Warnhinweise, Nutzergrenzen und Workspace-Administrationsregeln können sonst den Zugriff begrenzen. Es wurde keine Verifizierung beantragt und keine Freigabe behauptet.

Quelle: [Google – Sensitive scope verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification).

Für GitHub Pages ist `https://baumartens.github.io` der JavaScript-Ursprung, ohne Projektpfad. Der Domainnachweis muss vor Produktionsfreigabe mit der konkreten Console-Anforderung geprüft werden; keine Kontrolle über `github.io` behaupten. Die App darf auf Pages bleiben. Falls für Domainnachweis oder Isolation eine eigene Domain nötig wird, Aufwand und mögliche Kosten zuerst abstimmen.

Weitere Projekte unter derselben Origin teilen Browser-Speicher und Vertrauensgrenzen. Ein Pfad `/kuechenpilot/` bildet keine eigene Sicherheitsgrenze. Nur vertrauenswürdigen Code unter dieser Origin betreiben. Eine isolierte eigene Origin ist vor breiterer Verteilung zu prüfen, ohne jetzt vorsorglich Dienste einzurichten.

Quelle: [Google – OAuth-Webclient und autorisierte Ursprünge](https://developers.google.com/identity/oauth2/web/guides/get-google-api-clientid).

## Browser ohne Backend: ehrliche Produktgrenze

GIS-Token-Modell: Nutzer startet die Freigabe durch einen Klick. Token werden kurzzeitig im Arbeitsspeicher gehalten. Abrufe laufen während gültiger Sitzung automatisch; nach Ablauf oder Neuladen ist erneut eine Nutzeraktion nötig. Die Anmeldung bei Google selbst kann bestehen bleiben, ersetzt aber kein gültiges API-Token. Google kann erneut Kontoauswahl oder Anmeldung verlangen. Keine dauerhaften Refresh-Token im Browser ablegen.

Quelle: [Google – Token-Modell](https://developers.google.com/identity/oauth2/web/guides/use-token-model).

Das Oberziel „jeden Morgen ohne jeden Klick verbunden“ bleibt damit unerfüllt. Für zuverlässige längere Autorisierung wäre später ein separat genehmigter sicherer Dienst mit serverseitiger Tokenverwaltung und geeigneten Sitzungen zu prüfen. Weder dafür noch für Gmail wird jetzt Infrastruktur gebaut. Auf Safari/iPadOS 16 sind reale Anmeldung, Popup, Ablauf und Rückkehr weiterhin ungetestet.

## Freigabekriterien

1. Eigener OAuth-Client funktioniert auf dem echten iPad; Apple-App synchronisiert neue und geänderte Termine nach Google.
2. Zwei verschiedene Konten sehen ausschließlich eigene abgefragte Kalenderdaten, auch nach Trennen, Abbruch und verzögerten Antworten.
3. Aktives Konto wird zuverlässig angezeigt; kein Rückgriff auf Termine eines vorherigen Kontos. Mehrtab-Trennung und gemeinsames Gerät ausdrücklich prüfen.
4. Kalenderauswahl, Ganztag, Serien, Zeitzonen, Widerruf und fehlende Berechtigungen prüfen.
5. Datenschutzangaben, Scope-Prüfung, Domainnachweis und Google-Freigabestatus für die geplante Nutzergruppe dokumentieren.

Diese Punkte sind teils Architekturvorgaben, keine Behauptung einer bereits fertiggestellten Mehrnutzer-App. Gmail, Standort und weitere persönliche Einstellungen folgen nur auf gesonderten Auftrag.

## Prüfung: dauerhafte Anmeldung (9. Dezember 2026)

Status: nur Architektur geprüft, kein Backend eingerichtet. Die bisherige GIS-Token-Anmeldung bleibt aktiv; Neuladen erfordert weiterhin eine Verbindung. Monatswidget und Wetter sind davon getrennt.

Empfehlung nach Freigabe: kleine Cloudflare-Workers-Anwendung mit D1 für verschlüsselte Refresh-Tokens und serverseitige Sitzungen. OAuth Authorization Code Flow mit Offline-Zugriff, State/CSRF-Prüfung, PKCE soweit vom gewählten Google-Flow unterstützt, feste Redirect-URI. Google-Client-Secret und separater Verschlüsselungsschlüssel ausschließlich in Worker Secrets. Google-Tokens niemals im Browser, Repository, URLs oder Logs speichern. Backend ruft nur Calendar-Leseberechtigungen ab; keine dauerhafte Speicherung von Termintexten.

Jede zufällige Sitzung gehört genau zu einem Google-Konto. HttpOnly-/Secure-/SameSite=Lax-Cookie, serverseitig nur Hash der Sitzungskennung; Sitzungsrotation, absolute und Inaktivitätsgrenzen, CSRF-/Origin-Prüfung für Änderungen, Rate Limits. Alle Kalenderabfragen auf das Konto der Sitzung begrenzen, keine vom Client frei wählbare Benutzerkennung. Keine öffentlichen Caches für private Antworten (Cache-Control: no-store). Abmelden löscht Sitzung und Darstellung; „Verbindung trennen“ widerruft zusätzlich den Google-Zugriff. Auf gemeinsamem iPad bleibt eine dauerhaft angemeldete Sitzung für alle Gerätebenutzer zugänglich: Kontoname und ausdrücklicher Kontowechsel im Einstellungsdialog, alte Anzeige vor Wechsel leeren. Private Termine nur nach gesonderter Freigabe vorlesen.

### Safari und bestehende Adresse

Ein direkter Aufruf von baumartens.github.io zu einer workers.dev-Adresse mit Sitzungscookie ist wegen Safaris Drittanbieter-Cookie-Sperre keine zuverlässige Lösung. CORS oder SameSite=None beheben das nicht. Persistente Browser-Bearer-Tokens sind ebenfalls nicht die empfohlene Alternative.

Die einfachste robuste Lösung ist App plus API unter demselben Ursprung: eine zusätzliche kostenlose Worker-Adresse mit statischen App-Dateien und /api. Die bestehende GitHub-Pages-Version bleibt verfügbar. Das wäre eine zusätzliche App-Adresse und bedarf vor Umsetzung der Zustimmung. Safari-Daten sind ursprungsgebunden: Müllkalender und Rezepte bleiben in der bisherigen App erhalten, erscheinen aber nicht automatisch an der neuen Adresse. Vor Wechsel ist eine ausdrücklich bestätigte lokale Übernahme aller Speicherbereiche mit Vollständigkeitsprüfung nötig; niemals Browserdaten löschen. Alternative: eigene Domain für App und API, mit Domainkosten und ebenfalls Ursprungswechsel. Eine automatische Top-Level-Weiterleitung über das Backend könnte Pages erhalten, ist aber komplexer und hätte kurzlebige Browser-Sitzungsnachweise; nicht als einfachste Variante empfohlen.

### Kosten und Google-Testmodus

Workers Free: 100.000 Anfragen/Tag, 10 ms CPU je Aufruf. D1 Free: 5 Mio. gelesene und 100.000 geschriebene Zeilen/Tag, 5 GB Gesamtspeicher. Für private Kleinnutzung voraussichtlich ausreichend; tatsächlichen Aufwand messen. Keine Paid-Umstellung oder Abrechnung aktivieren. Bei ausgeschöpften Gratisgrenzen muss die App einen Fehler zeigen, statt kostenpflichtig weiterzulaufen.

Das vorhandene externe Google-Projekt im Testmodus liefert bei Calendar-Berechtigungen Refresh-Tokens mit sieben Tagen Lebensdauer. Auch ein Backend kann das nicht verlängern. Vor dauerhaftem Betrieb Veröffentlichung aus dem Testmodus prüfen; für spätere öffentliche Nutzung sind Googles Anforderungen an sensible Calendar-Scopes, Verifizierung, Datenschutzerklärung und Domainnachweis zu erfüllen, sofern keine Ausnahme gilt. Produktion bedeutet nicht automatisch verifiziert. Widerruf, Sicherheitsereignisse und abgelaufene Sitzungen können weiterhin eine erneute Anmeldung verlangen; „für immer angemeldet“ wird nicht zugesagt.

Quellen (geprüft am 9. Dezember 2026):
- https://developers.google.com/identity/protocols/oauth2/web-server
- https://developers.google.com/identity/protocols/oauth2#expiration
- https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification
- https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/d1/platform/pricing/
