# Gemini revision plan — Coptic Reader HK

Date: 1 January 2027  
Model: `gemini-3.5-flash-lite` via the stored Gemini connector helper.  
Raw output: `docs/gemini-revision-plan-raw.txt`

## What changed after the user's shared Gemini session

The app is centred on the user's 10 Excel workbooks, not generic sample sections:

Agpeya, Liturgy, Psalmody, Synaxarium, Unction, Baptism, Engagement, Funeral,
Home Blessings, and Bathing Prayer.

English/Arabic parallel reading is the primary mode. Coptic fields exist in the
data model only as optional structure and stay empty until a source confirms
Unicode Coptic text versus legacy-font encoding. Today/Katameros remains a
placeholder until daily readings and lectionary/season rules are supplied.

## Gemini checks adopted

- Normalized record fields: `book_slug`, `section_key`, `sequence_index`,
  `role`, `title_en`, `text_en`, `title_ar`, `text_ar`, `title_cop`,
  `text_cop`, `audio_ref`.
- Trim headers (notably Synaxarium `Day ` / `Month `), detect Arabic by
  Unicode range when headers are ambiguous, pivot Unction rows by
  ID/Type/Language, preserve source order.
- Never invent, translate, harmonize or fill missing liturgical text; blank
  source cells stay `null`. Do not invent Coptic transliteration or Katameros
  daily-reading logic.
- Static JSON generated at import time is viable for Vercel; no runtime API
  key or database is required for this stage.

## Language update (user, 1 January 2027)

User asked for Cantonese and Chinese support also. Added Traditional Chinese
(zh-Hant) and Cantonese (Jyutping + `audio_ref_yue`) fields and reader modes
EN/AR, EN/中文, AR/中文, 中文+廣東話, and single-language modes. Gemini
follow-up layout check saved in `docs/gemini-language-layout-raw.txt`:
stack columns on mobile, 50/50 on desktop, PingFang HK / Microsoft JhengHei
font stack, Chinese line-height 1.7–1.8, Jyutping as ruby/stacked annotation
when per-character data exists. No translations invented; placeholders until
the church supplies/confirms Chinese and Cantonese texts.
