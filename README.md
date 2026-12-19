# Sicherheit-im-Internet

Interaktive, deutschsprachige Präsentation und lokale Demo-Werkzeuge zu Kontosicherheit.

## Enthalten

- `index.html`: 18 Folien mit eigenem Vektor-Artwork, Animationen und redaktionellem Layout zu Passwörtern, 2FA, Phishing, SIM-Swapping, Malware und sicheren Downloads.
- `demo.html`: Passwortgenerator mit kryptografisch sicherem Zufall und TOTP-2FA-Generator nach RFC 6238.
- `test.html`: lokale Test-Webseite mit Demo-Account, Passwort-Hash, TOTP-Einrichtung und Login mit 2FA-Code.
- `assets/cover-art.svg`: eigenes Vektor-Artwork für Titel- und Abschlussfolie.
- `assets/crypto.js`: gemeinsame Base32-, SHA-1-, HMAC-SHA-1-, SHA-256-, TOTP- und Generator-Logik ohne externe Abhängigkeiten.
- `tests/crypto.test.js`: Tests gegen die RFC-6238-Testvektoren sowie Hash-, Passwort- und Generator-Tests.

## Lokal öffnen

Die HTML-Dateien können direkt im Browser geöffnet werden:

1. `index.html` für die Präsentation.
2. `demo.html` für Passwortgenerator und 2FA-App.
3. `test.html` für den Demo-Account und die 2FA-Einrichtung.

Für die 2FA-Verbindung kann der angezeigte `otpauth://`-Link oder der Base32-Schlüssel in einem Authenticator verwendet werden. Diese Demo erzeugt keinen QR-Code.

## Tests

Mit Node.js:

```sh
node tests/crypto.test.js
```

## Sicherheit und Grenzen

- Alle Demo-Funktionen laufen lokal im Browser und ohne externe Abhängigkeiten.
- Die Test-Webseite speichert Accounts nur im `localStorage` des Browsers.
- Das Passwort wird für die Demo mit einem zufälligen Salt und SHA-256 gehasht. Das ist keine Produktions-Authentifizierung.
- Keine echten Zugangsdaten, keine Phishing-Erfassung und keine Netzwerkübertragung verwenden.
- Die Test-Webseite ist nicht für den produktiven Einsatz gedacht.
