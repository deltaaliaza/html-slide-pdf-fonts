# Font Check Notes

Use `pdffonts output.pdf` when available.

Important columns:

- `name`: PDF font resource name. Chrome may show subset prefixes instead of the original family name.
- `emb`: `yes` means embedded.
- `sub`: `yes` means subset embedded. This is common and acceptable for generated PDFs.
- `uni`: `yes` means Unicode mapping exists.

Expected result:

- Fonts used by visible text should generally have `emb=yes`.
- `sub=yes` is not a failure for Chrome output.
- `uni=yes` is desirable for search, copy/paste, and editor recognition.

Known limitation:

Chrome often embeds only used glyph subsets. Directly adding new CJK text in a PDF editor can still produce missing glyphs. Recommend updating the HTML and exporting again.
