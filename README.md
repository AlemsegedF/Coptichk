# Coptic Reader HK

A free English / Arabic / Traditional Chinese (繁體中文) / Cantonese (廣東話) parallel reader for members of the Coptic church in
Hong Kong, rebuilt from the user's own Excel workbooks — like the Coptic
Reader app, for this parish. Prepared for GitHub repo `AlemsegedF/Coptichk`
and the linked Vercel project `coptichk`.

## The 11 books (imported 1 Jan 2027 — 7,439 records)

Agpeya · Liturgy · Psalmody · Synaxarium · Unction · Baptism · Engagement ·
Funeral · Home Blessings · Bathing Prayer (صلاة الطشت) · Wedding

See `docs/IMPORT_REPORT.md` for per-book counts, EN/AR coverage, the
App Comments requirements applied, and the public-repo permission warning.
Each book is a static page (`/book/<slug>`) loading only its own
`data/generated/<slug>.json`, with left menu (Home/book menu/settings/
search/calendar), right component menu, user-chosen aligned side-by-side
languages, and justified text.

Plus a Today/Katameros placeholder (daily readings were not in the supplied
workbooks) and Church Info placeholders.

Features: parallel reader modes EN/AR, EN/中文, AR/中文, 中文+廣東話 (Chinese
characters with Jyutping alongside), and single-language EN / عربي / 中文 /
廣東話 modes; Arabic RTL only in its column, search within a book, text-size controls, dark mode, and
presentation mode (large text, minimal UI) for projecting in church.
Coptic text is present only in Unction (278 entries, Unicode Coptic,
verified) plus French/Korean/Portuguese in the same source. No liturgical
text is invented; Chinese/Cantonese remain placeholders (no such columns in
the workbooks).

## Add the Excel files and import

1. Place the 10 supplied workbooks in `data/source/` with these filenames:
   `Agpeya.xlsx`, `Liturgy.xlsx`, `Psalmody.xlsx`, `synexarium.xlsx`,
   `Unction.xlsx`, `Baptism.xlsx`, `Engagment.xlsx`, `Funeral.xlsx`,
   `Home Blessings.xlsx`, `Bathing Prayer-صلاة الطشت.xlsx`
2. Install the importer dependency once: `pip install openpyxl`
3. Run the importer:

   ```bash
   npm run import-books
   # equivalent: python3 scripts/import-xlsx.py
   ```

   This writes per-book JSON to `data/generated/<slug>.json` (+ `index.json`;
   combined `books.json` also written for tooling, gitignored) with fields
   `book_slug, section_key, sequence_index, role, title_en, text_en,
   title_ar, text_ar, title_cop, text_cop, title_zh, text_zh, title_yue,
   text_yue, audio_ref, audio_ref_yue`. Optional Excel columns `Chinese`/`中文`,
   `Cantonese`/`廣東話`/`Jyutping`/`粵語拼音`, and `Cantonese Audio`/`廣東話錄音`
   are imported when present. It handles paired
   Title/Prayer + Title.1/Prayer.1, English/Arabic columns, Prayer/Arabic,
   Prayer/Unnamed: 1, Synaxarium Index/Day /Month /English/العربية (headers
   trimmed), and Unction ID/Type/Language/Prayer/time_stamp (pivoted by
   language). Blank cells stay `null`; source order is preserved.
4. Commit `data/generated/*.json` (per-book + index). Source `.xlsx` files
   are gitignored. **The GitHub repo is public — committing generated JSON
   publishes the texts; confirm church permission first, or make the repo
   private.** The app reads per-book JSON at build time and falls back to
   sample placeholders if absent.

**Permission check:** before public launch, confirm the church has permission
to publish these texts (translation/source rights), and confirm church name,
address, service times and contact details.

## Run and build

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build
```

Stack: Next.js App Router + TypeScript. No runtime API key or database.

## Deploy via GitHub → Vercel

1. Push this project to `AlemsegedF/Coptichk`.
2. Vercel project `coptichk` is already Git-linked to that repo, so a push to
   the production branch auto-deploys with default Next.js settings
   (build `npm run build`, install `npm install`, no env vars).
3. Check the production URL on mobile and in presentation mode.

## Chinese and Cantonese content needed

Traditional Chinese (Hong Kong written Chinese, zh-Hant) and Cantonese are
structured but not translated by the app. The church needs to supply/confirm:
Traditional Chinese texts per entry; Cantonese wording with Jyutping
transliteration; and Cantonese audio recordings (`audio_ref_yue`) if spoken
Cantonese playback is wanted. Book-title Chinese labels in the UI are
provisional and also need church confirmation. Until then, 中文/廣東話 modes
show clearly marked placeholders.

## Later: PWA / Android / Play Store

The original goal was an Android app. This web version can become an
installable PWA (offline texts, home-screen icon) and later be wrapped for
the Play Store (e.g. Trusted Web Activity) once content, audio/hymns index,
Katameros daily readings and church details are confirmed. Audio fields
(`audio_ref`) are already in the data model for hymn recordings.
