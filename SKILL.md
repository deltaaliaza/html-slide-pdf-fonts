---
name: html-slide-pdf-fonts
description: Prepare or repair HTML slide deck PDF export workflows so Chrome or Playwright preserves text layers and avoids Chinese font fallback/tofu glyphs. Use when the user has an HTML/React/front-end slide deck, wants to export or print to PDF, mentions Noto Sans TC, IBM Plex Sans, Google Fonts, self-hosted fonts, Playwright PDF, Chrome PDF, pdffonts, embedded fonts, Unicode mapping, or PDF editing/font fallback problems.
---

# HTML Slide PDF Fonts

Use this skill to make minimal, project-local changes for reliable HTML slide to PDF export while preserving live text.

## Core Rules

- Treat the HTML deck as the source of truth. Tell the user to edit HTML and re-export PDF instead of editing PDF text directly.
- Do not rasterize slides into screenshots unless the user explicitly asks for image-only output.
- Prefer self-hosted project fonts over CDN fonts for formal export.
- Do not base64-embed font files in HTML.
- Do not install global npm packages or modify user-home configuration.
- Do not change slide data/content such as `window.deckData` unless required by the user.
- Make the smallest change that fits the existing deck structure.

## Inspect First

Before editing, locate:

- Google Fonts or other CDN font links.
- CSS variables or declarations controlling display/body fonts.
- Existing `@page`, `@media print`, `body.printing`, and animation-disabling CSS.
- Existing package manager files and scripts.
- Existing `fonts/` and `scripts/` folders.

Keep CDN font links only as preview fallback if the user wants browser convenience. Ensure official export uses local `@font-face` first.

## Local Font Pattern

Add local faces near the top of the deck CSS:

```css
@font-face {
  font-family: "Noto Sans TC Local";
  src: url("fonts/NotoSansTC-Regular.ttf") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: block;
}
```

Repeat for required weights. For NYCU-style bilingual decks, default filenames are:

- `fonts/NotoSansTC-Regular.ttf`
- `fonts/NotoSansTC-Medium.ttf`
- `fonts/NotoSansTC-Bold.ttf`
- `fonts/NotoSansTC-Black.ttf`
- `fonts/IBMPlexSans-Regular.ttf`
- `fonts/IBMPlexSans-Medium.ttf`
- `fonts/IBMPlexSans-SemiBold.ttf`
- `fonts/IBMPlexSans-Bold.ttf`

Set font variables so local fonts are primary:

```css
:root {
  --font-display: "Noto Sans TC Local", "Noto Sans TC", "IBM Plex Sans Local", system-ui, sans-serif;
  --font-body: "IBM Plex Sans Local", "Noto Sans TC Local", "IBM Plex Sans", "Noto Sans TC", system-ui, sans-serif;
}
```

Use `font-display: block` for print-oriented exports. Avoid `swap` for formal PDF output.

## Export Script

If the project lacks a PDF export script, copy and adapt `scripts/export-pdf-template.mjs` from this skill into the project as `scripts/export-pdf.mjs`.

Adjust:

- HTML filename, usually `index.html` or `index44.html`.
- Output PDF filename.
- Required font filenames.
- Page size, usually `16in` by `9in` for 16:9 slide decks.

The script must:

- Open the HTML with Playwright Chromium.
- Use viewport `1920x1080` unless the deck is authored at another size.
- Wait for `load`.
- Wait for `document.fonts.ready`.
- Add `body.printing` before export.
- Use `page.pdf()` with `printBackground: true`, `preferCSSPageSize: true`, width and height.

## package.json

If the project has `package.json`, add:

```json
{
  "scripts": {
    "export:pdf": "node scripts/export-pdf.mjs",
    "check:pdf-fonts": "pdffonts index44.pdf"
  },
  "devDependencies": {
    "playwright": "^1.54.0"
  }
}
```

If no `package.json` exists, create the smallest private package file with those scripts.

Do not create or update a lockfile unless the user asks or the project already uses one and installation requires it.

## Font README

Create `fonts/README.md` when font files may be missing. Include:

- Exact required filenames.
- A note that export stops if files are missing.
- `pdffonts` meanings:
  - `emb=yes`: font is embedded.
  - `sub=yes`: only a subset is embedded; common for Chrome PDFs.
  - `uni=yes`: Unicode mapping exists, helping search/copy/editor recognition.
- A warning that Chrome font subsetting can still make direct PDF text editing fragile.

## Validation

Run what is feasible:

1. Syntax-check the export script with Node.
2. Run export once.
3. If fonts are missing, confirm the script fails clearly with the missing filenames.
4. If PDF is produced and `pdffonts` exists, run font inspection and report `emb`, `sub`, and `uni`.
5. Confirm no screenshot-based rasterization was introduced.

If Playwright browser binaries are missing, install them project-locally (`PLAYWRIGHT_BROWSERS_PATH=0`) when allowed. If sandbox blocks browser launch, request approval to run the export command.

For `pdffonts` interpretation details, read `references/font-check-notes.md` only when needed.

## Reporting

End with:

- Modified files.
- How to run export.
- How to verify fonts.
- Any environment blockers, such as missing `pdffonts`.
- Limitation: Chrome commonly subsets fonts, so HTML remains the master file for text edits.
