# YESU 耶穌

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

## Design / function upgrade (1 Jan 2027)

- **Church details live in one file: `lib/church.ts`** — name (EN/中文/عربي),
  address, directions, email, phone, `facebookUrl`, `mapUrl`, about text and
  `serviceTimes`. Fill in the PLACEHOLDER fields there; Home hero, Church page
  and footer update everywhere.
- Pages: `/` (hero, today card with Coptic date, continue reading, saved,
  library, church), `/books`, `/today` (Gregorian→Coptic conversion in
  `lib/coptic-date.ts`, verified 11 Sep 2026 = 1 Tout 1743; links into the
  Synaxarium section for the day), `/search` (global, all languages incl.
  中文/Jyutping, lazy index from `/api/search-index`), `/bookmarks`,
  `/church`, `/book/<slug>` (URLs and `rec-<section>-<seq>` anchors unchanged).
- Reader: sticky toolbar, reading-progress bar, language-pair picker
  (EN/AR/中文/廣東話/Coptic — a language appears only when the book actually
  has it, so 中文/廣東話 switch on automatically once `title_zh/text_zh/
  title_yue/text_yue` are merged into the book JSON), bookmarks, recently
  read / continue reading, font size, persisted dark mode, presentation mode
  with prev/next + keyboard, deep-link scroll + highlight from
  search/bookmarks/today (`?section=…#rec-…`).
- PWA: `app/manifest.ts`, gold-cross icons in `public/icons/`, service worker
  `public/sw.js` (app shell + visited book pages + search index offline),
  registered in production. Mobile bottom navigation: Home, Books, Today,
  Search, Church.
- 中文 / 廣東話 are draft AI translations pending church review (note shown in
  reader, home, church page and footer).

## Reference-inspired features (1 Jan 2027)

Feature ideas were taken from the Google Play "Coptic Prayers" app's feature
list only — no assets, texts or data were copied from it.

- **Verse of the Day** (`lib/verses.ts`, card on `/` and `/today`): 16 short
  scripture quotes rotating by Hong Kong day-of-year. English is the World
  English Bible (public domain); 繁體中文 + Jyutping are draft translations
  written for this app, labelled draft pending church review. Copy/share
  button (device share sheet, clipboard fallback).
- **Short Prayers** (`/short-prayers`, curated list in
  `lib/short-prayers.ts`): morning / through-the-day / evening & night
  prayers resolved server-side from `data/generated/agpeya.json` by
  section + title and linked to the reader anchor — no prayer texts are
  duplicated in code. Plus "pray a full hour" links for all 8 Agpeya hours.
- **Pascha / Holy Week** (`/pascha`): placeholder listing the days of Holy
  Week, clearly labelled "source needed — to be supplied by the church".
  Bible / Katameros placeholders on `/today` and `/books` carry the same
  "source needed" label.
- **Copy/share per record** in the reader (and presentation overlay):
  title + English + 中文 (draft-labelled) + deep link, via
  `navigator.share` with clipboard fallback (`app/components/ShareButton.tsx`).
- **Theme picker**: Navy/Gold (default), Cream/Light, Dark, Burgundy/Gold
  via CSS variables in `app/globals.css`, persisted in localStorage prefs.
  Compact select in the top bar, swatch picker under Church → Settings.
  Legacy saved `light` loads as Navy; the reader's Dark toggle now switches
  Dark ⇄ Navy.
- **Q&A / About** on `/church`: service times (to be confirmed), languages,
  draft-translation note, how to install the PWA, missing sources, privacy.
- **Bible quiz** (`/quiz`): 5 static questions drawn from `lib/verses.ts`,
  instant feedback and score.

## Roadmap

- **Audio hymns**: `audio_ref` / `audio_ref_yue` fields exist in the data
  model; needs hymn recordings/index from the church, then a player in the
  reader (Psalmody first).
- **Pascha / Holy Week content**: needs the Pascha source book from the
  church; `/pascha` is ready to become a reader book like the others.
- **Bible / Katameros source**: daily readings + Bible text must match the
  Coptic Reader source per the church's App Comments; source still needed.
- **Quiz**: more questions (ideally church-reviewed, maybe Synaxarium-based),
  daily question, streaks — currently 5 static verse questions.
- **Verse of the Day**: expand beyond 16 verses once 中文/Jyutping drafts are
  church-reviewed; consider aligning with the Coptic calendar/feasts.
- Chinese/Cantonese review of all draft translations (books, verses, quiz)
  and Cantonese audio, as noted above.

## YESU v2 (1 Jan 2027)

Renamed **YESU 耶穌** — St. Mark & St. Thomas Coptic Orthodox Church – Hong Kong.
Church details from public Facebook/Instagram pages (facebook.com/coptichk,
@st._thomas_coptic_church_hk): Kwun Tong address, Fr Dawoud Hanna,
+852 5743 5749, fr.dawoud.hk@gmail.com, yesu25.com, YouTube @SMCOA.
Service times still to be confirmed. "Message Fr Dawoud" WhatsApp/SMS/call/email
deep links on Home, Church page and floating button (confirm WhatsApp number).

### Chinese / Cantonese translation
AI draft translation EN -> Traditional Chinese (zh-Hant) + written Cantonese,
Jyutping generated deterministically (`jyutping` pip package), via
`scripts/translate-books.py` (Gemini, resumable cache in
`data/generated/translations/`). Coverage 1 Jan 2027: all books 100% of
translatable records except Synaxarium 1,730/1,768 (97.9%; Gemini quota
429 on the last 38 — rerun the script to finish). Draft pending church review.

### Android APK download
Do not commit the APK to git. Host it as a GitHub Release asset (recommended)
or other file host, then set `NEXT_PUBLIC_APK_URL` in Vercel env to the
download URL; the Download section appears automatically. The reference APK
(Yesu, com.example.coptic_reader, Flutter) contains a 4-language Bible +
Katameros daily-readings DB and a Chinese Vespers book — ask the church for
those source exports rather than extracting from the APK.
