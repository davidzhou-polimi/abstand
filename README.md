# Abstand

Sito desktop e webapp mobile di Abstand, centro di sviluppo cognitivo fittizio (Laboratorio di Sintesi Finale, Antidisciplinary Lab, Politecnico di Milano). Dopo il test in cabina l'utente ritira il referto dal telefono con un QR e riceve il programma di 3 mesi per diventare «Absolute».

Design: file Figma «Sito», pagina «Area personale».

## Stack

Vite, React, TypeScript, React Router; CSS Modules con le variabili e gli stili di testo di Figma. Sito statico, nessun server.

```bash
npm install
npm run dev      # sito: http://localhost:5173/ · webapp: http://localhost:5173/app/
npm run build    # cartella dist/
```

## Pubblicazione

A ogni push su `main` il workflow `.github/workflows/deploy.yml` compila tutto con il percorso `/abstand/` e lo pubblica su GitHub Pages:

- https://davidzhou-polimi.github.io/abstand/ – sito desktop (`index.html` → `src/site/`), con le pagine in `/how-it-works/`, `/programme/`, `/research/`, `/our-mission/`, `/about-us/`;
- https://davidzhou-polimi.github.io/abstand/app/ – webapp (`app/index.html` → `src/`), dove arriva il QR della cabina (`docs/QR.md`).

Gli indirizzi vecchi portano ancora al posto giusto: `/sito/…` alle pagine del sito, `/profile`, `/training`… alla webapp in `/app/`, e il QR senza `app/` (`/abstand/#d=…`) alla webapp con i dati. In locale (`npm run dev`) il sito è su http://localhost:5173/ e la webapp su http://localhost:5173/app/.

## Dove sta cosa

- `src/styles/tokens.css`: variabili Figma (Primitivi, Dimensioni, Semantici), stessi nomi con `-` al posto di `/`.
- `src/styles/typography.css`: stili di testo Figma, una classe per stile (`Heading/H4` → `.t-heading-h4`).
- `src/styles/fonts.css` e `public/fonts/`: 26A1 Marund e Marund Mono.
- `src/components/`: i componenti Figma (Button, Outline Button, Form Input, Important Person Card, Accettazione termini e condizioni) e la Grana.
- `src/data/`: testi e contenuti (profilo, programma, video del mese 1).
- `src/screens/`: una schermata per frame Figma.
- `docs/QR.md`: il formato del QR con cui la cabina (`muting.py` e la sua dashboard, gestiti dalla collega e tenuti fuori dal repository) porta il risultato alla webapp.

## Schermate

| Percorso (dentro `/app/`) | Frame Figma |
| --- | --- |
| `/` | Test result 1 (213:532) |
| `/report` | Test result 2 (213:568) |
| `/profile` | Profile creation (174:399) |
| `/program` | Personalized program (173:333) |
| `/program/active` | Onboarding complete (173:309) |
| `/training` | Training videos (174:457) |
| `/training/video/01` | Video 01 · Observe, don’t absorb · Details (174:583) |
| `/training/video/01/player` | Video 01 · Player and subtitles (174:603) |
| `/training/video/01/complete` | Video 01 · Lesson complete (174:648) |
