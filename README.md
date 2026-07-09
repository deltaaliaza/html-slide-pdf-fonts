# html-slide-pdf-fonts

A Codex skill for preparing HTML slide decks for PDF export while preserving live text layers and reducing Chinese font fallback/tofu glyph problems.

Use it when a deck is built as HTML, React, or another frontend slide format and needs to be exported through Chrome or Playwright as a PDF with embedded local fonts.

## What It Does

- Adds a minimal self-hosted `@font-face` strategy.
- Prioritizes local CJK and Latin fonts over Google Fonts/CDN fonts.
- Uses `font-display: block` for print-oriented export.
- Provides a Playwright PDF export script template.
- Requires `document.fonts.ready` before PDF export.
- Adds a `body.printing` export state.
- Keeps text as PDF text, not screenshot images.
- Documents how to inspect output with `pdffonts`.

## Install

Copy this folder into your Codex skills directory:

```text
~/.codex/skills/html-slide-pdf-fonts
```

On Windows, that is usually:

```text
C:\Users\<you>\.codex\skills\html-slide-pdf-fonts
```

Then restart or refresh Codex so the skill is discoverable.

## Usage

Example prompt:

```text
Use $html-slide-pdf-fonts to prepare this HTML slide deck for PDF export without Chinese font fallback.
```

Or in Chinese:

```text
使用 $html-slide-pdf-fonts 幫我把這個 HTML slide 專案改成可安全匯出 PDF，避免中文字型 fallback。
```

## Expected Project Pattern

The target HTML slide project should keep fonts inside the project, for example:

```text
fonts/
  NotoSansTC-Regular.ttf
  NotoSansTC-Medium.ttf
  NotoSansTC-Bold.ttf
  NotoSansTC-Black.ttf
  IBMPlexSans-Regular.ttf
  IBMPlexSans-Medium.ttf
  IBMPlexSans-SemiBold.ttf
  IBMPlexSans-Bold.ttf
scripts/
  export-pdf.mjs
package.json
index.html
```

The skill intentionally does not include font files. Add fonts to each slide project according to its license and distribution rules.

## Files

```text
html-slide-pdf-fonts/
  SKILL.md
  agents/
    openai.yaml
  scripts/
    export-pdf-template.mjs
  references/
    font-check-notes.md
```

## Notes

Chrome-generated PDFs commonly subset embedded fonts. `sub=yes` in `pdffonts` is normal. For future text edits, update the HTML source and export again instead of treating the PDF as the editing master.
