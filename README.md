# Die Schwiesselmänner – Familienchronik & Ahnenforschung

> Entwickelt von **[141-Solution](https://github.com/141-Solution)** im Auftrag von **Christian Schwiesselmann**

Eine moderne Webanwendung zur Ahnenforschung der Familie Schwiesselmann, erstellt mit **Next.js 15**, **TypeScript** und **Tailwind CSS**.

---

## Funktionen

- **Eigenes CMS mit WYSIWYG-Editor** (Tiptap) – Beiträge und Chronologie direkt im Browser bearbeiten, inkl. Bildern, Links, Überschriften, Listen
- **Verwaltungsbereich** unter `/admin` mit Login
- **GEDCOM-Upload** – neueste Stammbaum-Datei (z. B. Ancestry-Export) hochladen, die Website aktualisiert sich sofort
- **Datenschutz** – lebende Personen werden automatisch anonymisiert (DSGVO, § 7 IT-Vertrag)
- **Stammbaum** – Personensuche, Vorfahrenansicht, Familien und Kinder
- **Chronologie** – Chronik der Schwießelmänner mit automatischem Inhaltsverzeichnis
- **Aus der Tageslöhnerei** – Beiträge mit Status Entwurf / Angekündigt / Veröffentlicht
- **Kontakt** – Formular mit Client- und Server-Validierung, Spam-Schutz und optionalem E-Mail-Versand
- Responsives Design in erdigen Farbtönen

---

## Technologie-Stack

| Bereich      | Technologie                                     |
|--------------|-------------------------------------------------|
| Framework    | Next.js 15 (App Router)                         |
| Sprache      | TypeScript 5                                    |
| Styling      | Tailwind CSS 4 + Typography-Plugin              |
| Editor       | Tiptap 3                                        |
| Speicher     | Vercel Blob (privat) · lokal: Dateisystem       |
| Login        | Signierte Session-Cookies (jose)                |
| E-Mail       | Nodemailer 8                                    |
| Datenformat  | GEDCOM 5.5                                      |

---

## Projektstruktur

```
src/
├── app/
│   ├── (site)/              # Öffentliche Website (Start, Stammbaum, Chronologie, Beiträge, Kontakt)
│   ├── admin/
│   │   ├── login/           # Anmeldeseite
│   │   ├── (panel)/         # Geschützte Verwaltung (Übersicht, Beiträge, Chronologie, Stammbaum)
│   │   └── actions.ts       # Server Actions (Speichern, Login, …)
│   ├── api/
│   │   ├── admin/gedcom/    # GEDCOM hochladen / herunterladen
│   │   ├── admin/media/     # Bilder hochladen
│   │   └── contact/         # Kontaktformular
│   └── media/[...path]/     # Liefert hochgeladene Bilder aus
├── components/
│   └── admin/               # Editor, Formulare, Upload
├── content/                 # Ausgangstext der Chronologie
├── lib/
│   ├── auth/                # Login & Sessions
│   ├── content/             # Inhaltsmodell, Repository, HTML-Bereinigung
│   ├── storage.ts           # Vercel Blob / Dateisystem
│   ├── gedcom-parser.ts     # GEDCOM-Parser
│   └── gedcom-privacy.ts    # Anonymisierung lebender Personen
└── middleware.ts            # Schützt /admin
```

---

## Lokale Entwicklung

**Voraussetzung:** Node.js ≥ 20

```bash
npm install
cp .env.local.example .env.local   # ADMIN_PASSWORD eintragen
npm run dev
```

- Website: `http://localhost:3000`
- Verwaltung: `http://localhost:3000/admin`

Ohne `BLOB_READ_WRITE_TOKEN` werden Inhalte lokal in `data/store/` gespeichert. Liegt noch kein hochgeladener Stammbaum vor, werden lokal die `.ged`-Dateien aus `data/gedcom/` verwendet.

---

## Deployment auf Vercel

1. Repository in Vercel importieren (Framework wird automatisch erkannt).
2. **Storage → Create → Blob** wählen, als Zugriff **Private** einstellen und mit dem Projekt verbinden. Dadurch wird `BLOB_READ_WRITE_TOKEN` automatisch gesetzt.
3. Unter **Settings → Environment Variables** eintragen:
   - `ADMIN_USERNAME` (z. B. `admin`)
   - `ADMIN_PASSWORD` – langes, sicheres Passwort
   - `SESSION_SECRET` – mind. 32 zufällige Zeichen:
     `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`
   - optional `NEXT_PUBLIC_SITE_URL` und die SMTP-Variablen
4. Deployen, unter `/admin` anmelden und unter **Stammbaum** die GEDCOM-Datei hochladen.

> Der Ordner `data/` ist bewusst nicht im Git-Repository (personenbezogene Daten). Auf Vercel kommt der Stammbaum ausschließlich über den Upload in die Website.

---

## Kontaktformular & E-Mail

Ohne SMTP-Konfiguration werden Anfragen nur im Server-Log protokolliert. Für den E-Mail-Versand die Variablen `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` und `CONTACT_TO` setzen (siehe `.env.local.example`).

---

## Lizenz

Dieses Projekt ist proprietär. Details siehe [LICENSE](LICENSE).

---

## Impressum

Entwickelt von **141-Solution** im Auftrag von **Christian Schwiesselmann**.  
© 2025–2026 Christian Schwiesselmann. Alle Rechte vorbehalten.
