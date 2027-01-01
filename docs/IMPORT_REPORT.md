# Import report — 1 Jan 2027

11 workbooks imported, **7,439 records**. Per-book JSON in
`data/generated/<slug>.json` (+ `index.json` counts); the app loads one book
per static page (`/book/<slug>`), so no page carries the whole library.
Worst page (Synaxarium) is ~4.5 MB HTML / ~1.3 MB gzipped — acceptable for
MVP; section-level routes are the future optimisation.

| Book | Records | EN text | AR text | Other |
|---|---:|---:|---:|---|
| Agpeya | 372 | 343 (92%) | 344 (92%) | rest title-only rows; 9 hour sheets |
| Liturgy | 1,967 | 1,949 (99%) | 1,812 (92%) | Vespers/Matins/St Basil/St Gregory/St Cyril |
| Psalmody | 753 | 753 | 752 | Sunday Psalmody |
| Synaxarium | 1,768 | 1,746 (99%) | 1,746 (99%) | sections by Coptic month-day (tout-1 …) |
| Unction | 424 | 423 | 423 | Coptic (Unicode) 278, French 322, Korean 292, Portuguese 195 |
| Baptism | 382 | 382 | 382 | |
| Engagement | 118 | 117 | 118 | |
| Funeral | 881 | 874 | 881 | AR|EN column order in source |
| Home Blessings | 188 | 188 | 188 | AR|EN column order in source |
| Bathing Prayer | 226 | 226 | 225 | |
| Wedding | 360 | 360 | 360 | EN|AR column order in source |

No duplicates detected. **No Chinese or Cantonese columns in any workbook** —
中文/廣東話 remain placeholders until the church supplies texts/Jyutping/audio.

## Unction: which file was used

`Unction.xlsx` (database dump: ID/Type/Language/Prayer, 2,545 rows) was used,
not `Unction_of_the_sick.xlsx` (424 EN/AR paired rows). The dump contains the
same 424 positions in six languages (codes verified: 1=Arabic, 2=English,
5=French, 9=Korean, 14=Coptic Unicode, 17=Portuguese; Type 1=priest,
2=deacon, 3=people), pivoted by position `((ID-1) % 424) + 1`. The paired
file is a subset (EN/AR only) and was not imported, to avoid duplicates.

## PDFs

- The 14 MB Arabic-named PDF is **not Synaxarium**: 9 landscape image-only
  pages, “The Year of Return to God 2027” (سنة الرجوع إلى الله ٢٠٢٧, James 4:8),
  a Gemini Notebook-style presentation. Not imported. It could become a
  2027 theme/banner asset if the church wants it.
- `App_Comments.pdf` (3 pp.) requirements and what was applied:
  - User-controlled languages, aligned side by side, not stacked → language
    modes in left menu; parallel columns stay side by side even on mobile.
  - Left menu (Home / book menu / Settings / search / calendar date) → added.
  - Right menu with prayer components → section/component list added.
  - Justified text → applied to all language columns.
  - Bible text must match Coptic Reader App; left chapter menu + right verse
    menu for Bible → **not done**: no Bible/Katameros source supplied yet.
  - Agpeya first hour content may actually be Vespers → **flagged for church
    audit**; source sheet is named Matins, not corrected without confirmation.
  - English punctuation needs fixing → **not auto-edited**; needs a reviewed
    pass so liturgical wording is not silently changed.

## Gemini data-quality check

Gemini (`gemini-3.5-flash-lite`, stats only, no liturgical text sent) flagged:
Agpeya first-hour accuracy, missing Chinese/Cantonese, incomplete Unction
language sets, and justified-text/punctuation readability. Raw output:
`docs/gemini-data-quality-raw.txt`.

## Public-repo warning

`AlemsegedF/Coptichk` is public. Committing `data/generated/*.json` publishes
the full EN/AR (and partial Coptic/FR/KO/PT) texts. Source `.xlsx` files are
gitignored by default. **User/church must confirm permission to publish these
texts publicly before pushing.** If not, make the repo private first.
