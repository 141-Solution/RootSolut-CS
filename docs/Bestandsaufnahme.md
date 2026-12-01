# Bestandsaufnahme – Projekt Ahnenforschung (AhF)

Stand: 01.12.2026 (Projektstart lt. Planung) · Repo: `141-Solution/RootSolut-CS`, Branch `master` (`ff3bc0f`)

Abgleich des Repo-Inhalts mit Projektantrag, Planungsphase (Pflichtenheft, PSP) und Steuerungsphase.

---

## 1. Was im Repo liegt

### Projekt-/Vertragsdokumente

| Datei | Inhalt |
|---|---|
| `README.md` | Projektbeschreibung, Tech-Stack, Setup, SMTP-Konfiguration |
| `LICENSE` | Proprietäre Lizenz (C. Schwießelmann) |
| `IT-Vertrag-Schwiesselmannabercooler.md` | IT-Dienstleistungsvertrag (§ 1–12), unentgeltlich, Meilensteine 13.04.–04.05.2026 |
| `claude.md` | Prompt/Anforderungsliste, mit der das Code-Grundgerüst erzeugt wurde |
| `.env.local.example` | Vorlage für SMTP-Variablen |

Projektantrag (`.docx`), Planungs- und Steuerungsphase (PDF) liegen **nicht** im Repo, obwohl die Steuerungsphase GitHub als gemeinsames Steuerungsdokument festlegt.

### Anwendung (Next.js App Router, TypeScript, Tailwind 4)

| Route / Datei | Funktion | Datenquelle |
|---|---|---|
| `/` – `src/app/page.tsx` | Startseite: Hero, Kennzahlen (Personen/Familien aus GEDCOM, „4+ Generationen“ hartkodiert), Schnelllinks, neueste Beiträge | GEDCOM, Artikel |
| `/stammbaum` – `src/app/stammbaum/page.tsx` + `components/StammbaumClient.tsx` + `components/PedigreeView.tsx` | Personenliste mit Suche (Name/Ort, 200 ms Debounce), Vorfahrenansicht (Pedigree) mit Eltern/Großeltern, Ehepartner und Kinder, Navigation per Klick | GEDCOM |
| `/chronologie` – `src/app/chronologie/page.tsx` | Familienchronik als Fließtext in 15 Abschnitten mit Inhaltsverzeichnis (Schwiessel, Bassewitz, Rostock 1426, Boitin/Lübzin, Zerniner Ast, …) | **im Code hartkodiert** |
| `/tagesloehnerei` + `/tagesloehnerei/[slug]` | Artikelliste und Einzelartikel | JSON aus `data/articles/` |
| `/kontakt` – `src/app/kontakt/page.tsx` | Formular Name/E-Mail/Nachricht, Client-Validierung | – |
| `/api/contact` – `src/app/api/contact/route.ts` | Server-Validierung, Versand per Nodemailer wenn `SMTP_HOST` gesetzt, sonst Konsolen-Log | `.env.local` |
| `components/Navigation.tsx` | Kopfnavigation, mobiles Burger-Menü | – |
| `lib/gedcom-parser.ts` | Eigener GEDCOM-5.5-Parser: INDI (Name, Geschlecht, Geburt/Tod mit Ort, FAMS/FAMC, Notiz), FAM (Mann, Frau, Kinder, Heirat); `extractEvents()` für Zeitleiste | – |
| `lib/gedcom-loader.ts` | Lädt alle `.ged` aus `data/gedcom/` und führt sie zusammen | – |
| `lib/articles.ts` | Lädt Artikel-JSONs; nur Slugs in `PUBLISHED_ARTICLES` sind sichtbar | – |

Design: erdige Farben (Grün/Braun/Orange), Schriften Cormorant Garamond + Source Sans 3, responsiv.

### Daten

- `data/` ist seit `acd3207` in `.gitignore`, die GEDCOM-Datei wurde in `730729d` aus dem Repo gelöscht. Wer frisch klont, hat **keine Daten**.
- Lokal vorhanden: `data/gedcom/Schwießelmann Stammbaum.ged` (Ancestry-Export, GEDCOM 5.5.1, ~970 KB) mit **757 Personen und 271 Familien**.
- `data/articles/` (3 JSON-Artikel) wurde in `359fb60` gelöscht und existiert lokal nicht mehr. Die Seite „Aus der Tageslöhnerei“ ist dadurch **leer**.

### Build-Status

`npm run build` läuft fehlerfrei durch (Next.js 16.2.10, Turbopack). Alle Seiten werden statisch erzeugt, nur `/api/contact` ist dynamisch. Es gibt keine automatisierten Tests.

### Nicht committete Änderungen im Arbeitsverzeichnis

- `package.json` / `package-lock.json`: Upgrade `next` 15.5 → **16.2**, `nodemailer` 8 → **9**
- `tsconfig.json`, `next-env.d.ts`: von Next 16 automatisch angepasst (`jsx: react-jsx`, `.next/dev/types`)
- `eslint-config-next` steht noch auf 15.3.1; das Skript `npm run lint` nutzt `next lint`, das es unter Next 16 nicht mehr gibt (nicht getestet).
- README nennt noch Next.js 15 / Nodemailer 8.

### Git-Historie (Kurzfassung)

Alle Commits vom 13.04.2026: Grundgerüst (`6d3b1bf`), Design-Überarbeitung und Entfernen der Artikel-/Timeline-Komponente (`359fb60`), IT-Vertrag (`79d304a`), README/LICENSE (PR #1), Daten aus dem Repo entfernt (`acd3207`, `730729d`). Seitdem keine Commits mehr.

---

## 2. Abgleich mit dem Pflichtenheft

| ID | Kriterium | Stand | Bemerkung |
|---|---|---|---|
| /M10/ | Darstellung Ahnenforschungsdaten | ✅ erfüllt | aus GEDCOM |
| /M20/ | Stammbaum | ✅ erfüllt | Suche + Vorfahrenansicht |
| /M30/ | Familienchronik | ✅ erfüllt | Text aber hartkodiert in `page.tsx` |
| /M40/ | Briefauszug „Neues aus der Tagelöhnerei“ | ❌ fehlt | Seite existiert, Inhalt gelöscht; Brief ist nirgends im Repo |
| /M50/ | Bearbeitung ohne Quellcode (WYSIWYG) | ❌ fehlt | kein CMS vorhanden |
| /M60/ | Medien-Management | ❌ fehlt | kein Upload, keine Bilder im Projekt |
| /M70/ | Responsives Menü | ✅ erfüllt | Menüeinträge hartkodiert, also nicht „anpassbar“ durch den AG |
| /M80/ | Kontaktformular | 🟡 teilweise | funktioniert nur mit Server + SMTP (siehe 3.1); keine Dateianhänge für Ahnendaten |
| /M90/ | Impressum | ❌ fehlt | |
| /M100/ | Datenschutzerklärung / DSGVO | ❌ fehlt | kein Einwilligungshinweis am Formular |
| /W10/ | Inhaltsbaukasten | ❌ | |
| /W20/ | Mehrsprachigkeit | ❌ | |
| /W30/ | Rollen/Rechte | ❌ | |

### Abnahmekriterien

| ID | Stand |
|---|---|
| /AK10/ Stammbaum, Chronik, Briefauszug | 🟡 Briefauszug fehlt |
| /AK20/ Text ohne Quellcode ändern | ❌ |
| /AK30/ Bild hochladen und einbinden | ❌ |
| /AK40/ Bedienbar auf PC/Smartphone | 🟡 Layout responsiv, nicht systematisch getestet |
| /AK50/ Kontaktanfrage kommt an | ❌ auf GitHub Pages nicht lauffähig |
| /AK60/ Stammbaum lädt schnell | 🟡 `stammbaum.html` ist ~600 KB, weil alle 757 Personen eingebettet werden |
| /AK70/ Impressum + Datenschutz von jeder Seite erreichbar | ❌ |

---

## 3. Offene Probleme und Risiken

### 3.1 Architektur passt nicht zum geplanten Hosting
Pflichtenheft 2.5 sieht **Next.js Static Export auf GitHub Pages** vor. Der aktuelle Code nutzt eine API-Route (`/api/contact`) mit Nodemailer. API-Routen laufen bei `output: "export"` nicht. Für GitHub Pages braucht das Kontaktformular einen externen Formular-Dienst; außerdem ist `output: "export"` in `next.config.ts` noch nicht gesetzt.

### 3.2 Datenschutzfilter fehlt (AP 3.2.1)
Der Parser übernimmt alle Personen ungefiltert. Im lokalen GEDCOM sind mindestens **16 Personen nach 1926 geboren und ohne Sterbeeintrag**, also möglicherweise lebend. Nach Pflichtenheft 2.8 dürfen sie ohne schriftliche Einwilligung nicht veröffentlicht werden. Ancestry-Exporte markieren Lebende teils nur durch fehlende Daten, deshalb muss der Filter auch Personen ohne Geburtsdatum berücksichtigen.

### 3.3 Kein CMS (AP 3.1.3)
Kernanforderung /M50/–/M60/ ist komplett offen. Chronik und Menü sind im Quellcode hinterlegt. Die Planung nennt ein „Git-basiertes Headless-CMS“ (2.5), das AP 3.1.3 aber ein „eigenes CMS“. Das ist noch nicht entschieden. Für Static Export plus GitHub sind Git-basierte CMS mit Visual Editing naheliegend (z. B. Decap CMS, TinaCMS, Keystatic). Dafür müssten Chronik und Brief als Markdown/JSON-Dateien ausgelagert werden.

### 3.4 Inhalte fehlen im Repo
- GEDCOM ist gitignored. Es muss entschieden werden, ob die Datei (nach Datenschutzfilterung) ins Repo des AG kommt, das ist ohnehin die geplante Datenquelle.
- Der Brief „Neues aus der Tagelöhnerei“ fehlt vollständig und muss vom AG beschafft werden.

### 3.5 Sicherheit (Risiko R3)
`route.ts` baut die HTML-Mail aus `name` und `message`, ohne sie zu escapen (HTML-Injection in die Mail an den AG). Es gibt weder Rate-Limit noch Spam-Schutz. Bei einem Wechsel zu einem Formular-Dienst fällt das weg.

### 3.6 Kleinere Punkte
- README nennt `MAIL_TO`, der Code liest aber `CONTACT_TO`.
- Begriff uneinheitlich: Code/Navigation „Tageslöhnerei“, Projektdokumente „Tagelöhnerei“.
- Kennzahl „4+ Generationen“ ist hartkodiert.
- `extractEvents()` im Parser ist ungenutzt, seit die Timeline-Komponente entfernt wurde. Die Chronologie zeigt nur Text, keine GEDCOM-Ereignisse.
- `PUBLISHED_ARTICLES` ist hartkodiert auf einen Slug, den es nicht mehr gibt.

---

## 4. Abgleich mit dem Steuerungsdokument (Fortschritt je AP)

| AP | lt. Steuerung | tatsächlich im Repo |
|---|---|---|
| 3.1.1 Weblayout | 100 % | ✅ plausibel: Layout, Navigation, alle Seiten vorhanden |
| 3.1.2 Inhalte importieren | 10 % | Stammbaum + Chronik drin, Brief fehlt, eher ~60 % |
| 3.1.3 CMS | 10 % | nichts im Repo (ggf. nur Konzept) |
| 3.2.1 Datenschutzfilter | 0 % | ✅ stimmt, 0 % |
| 3.2.2 Testing | 30 % | keine Tests oder Testprotokolle im Repo |
| 4.1.1 Web-APP / GitHub Pages | 0 % | kein Deployment-Workflow, kein Static Export |

Auffälligkeiten in den Dokumenten:
- Steuerungsphase: Statusdatum **21.01.2026** gegenüber Version 13.11.2026, vermutlich Tippfehler.
- MTA-Tabelle: Prognosen 06.10. / 10.11. liegen vor den Planterminen 02.12. / 04.12.
- IT-Vertrag: Meilensteintermine April/Mai 2026, Planung Dezember 2026. Der Vertrag müsste angepasst werden.
- Planungsphase: „Verglich“ statt „Vergleich“ (Meilenstein 3.3.1).

---

## 5. Empfohlene nächste Schritte (nach kritischem Pfad)

1. **Dependency-Upgrade klären** (Next 16 / Nodemailer 9): committen oder verwerfen, `eslint-config-next` und `lint`-Skript angleichen.
2. **Static Export einrichten** (`output: "export"`), Kontaktformular auf Formular-Dienst umstellen und GitHub-Pages-Workflow anlegen.
3. **CMS auswählen** (Git-basiert) und Chronik, Brief und Menü in Inhaltsdateien auslagern (AP 3.1.3).
4. **Datenschutzfilter** im GEDCOM-Loader: lebende Personen ausblenden oder anonymisieren (AP 3.2.1).
5. **Impressum + Datenschutzerklärung** als Seiten anlegen und im Footer verlinken (/M90/, /M100/).
6. **Briefauszug** vom Auftraggeber anfordern und einpflegen (/M40/).
7. Projektdokumente (Antrag, Planung, Steuerung) in `docs/` ablegen, damit das Repo wie beschlossen als Steuerungsdokument dient.
