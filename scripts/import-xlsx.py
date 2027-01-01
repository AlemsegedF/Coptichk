#!/usr/bin/env python3
"""Convert the 10 Coptic Reader Excel workbooks to normalized JSON.

Usage:
  pip install openpyxl
  python3 scripts/import-xlsx.py [--source data/source] [--out data/generated/books.json]

Place workbooks in data/source/ using the supplied filenames:
  Agpeya.xlsx, Liturgy.xlsx, Psalmody.xlsx, synexarium.xlsx, Unction.xlsx,
  Baptism.xlsx, Engagment.xlsx, Funeral.xlsx, Home Blessings.xlsx,
  Bathing Prayer-صلاة الطشت.xlsx

Output records:
  book_slug, section_key, sequence_index, role, title_en, text_en,
  title_ar, text_ar, title_cop, text_cop, title_zh, text_zh,
  title_yue, text_yue, audio_ref, audio_ref_yue

Optional columns: Chinese/中文 (Traditional Chinese), Cantonese/廣東話/
Jyutping/粵語拼音 (Cantonese/Jyutping), Cantonese Audio/廣東話錄音.

Blank source cells stay null. Nothing is translated or invented.
Coptic columns are only filled if a header explicitly says Coptic/قبطي;
check Unicode vs legacy-font encoding before publishing those fields.
"""
import argparse, json, re, sys
from pathlib import Path

try:
    from openpyxl import load_workbook
except ImportError:
    sys.exit("openpyxl is required: pip install openpyxl")

BOOK_FILES = {
    "agpeya.xlsx": "agpeya",
    "liturgy.xlsx": "liturgy",
    "psalmody.xlsx": "psalmody",
    "synexarium.xlsx": "synaxarium",
    "synaxarium.xlsx": "synaxarium",
    "unction.xlsx": "unction",
    "baptism.xlsx": "baptism",
    "engagment.xlsx": "engagement",
    "engagement.xlsx": "engagement",
    "funeral.xlsx": "funeral",
    "home blessings.xlsx": "home-blessings",
    "bathing prayer-صلاة الطشت.xlsx": "bathing-prayer",
    "wedding book.xlsx": "wedding",
    "wedding.xlsx": "wedding",
}
ARABIC = re.compile(r"[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]")

def clean(v):
    if v is None: return None
    s = str(v).replace("\xa0", " ").strip()
    return s or None

def slugify(s):
    s = re.sub(r"[^a-z0-9]+", "-", str(s).strip().lower()).strip("-")
    return s or "section"

def is_arabic(s):
    return bool(s and ARABIC.search(s))

def record(book, section, idx, role="prayer", **kw):
    r = dict(book_slug=book, section_key=section, sequence_index=idx, role=role,
             title_en=None, text_en=None, title_ar=None, text_ar=None,
             title_cop=None, text_cop=None, title_zh=None, text_zh=None,
             title_yue=None, text_yue=None, audio_ref=None, audio_ref_yue=None,
             text_fr=None, text_ko=None, text_pt=None)
    r.update({k: clean(v) for k, v in kw.items()})
    return r

def pair_assign(title1, text1, title2, text2):
    """Assign two title/text pairs to EN/AR by script detection."""
    first_ar = is_arabic(title1) or is_arabic(text1)
    second_ar = is_arabic(title2) or is_arabic(text2)
    if first_ar and not second_ar:
        return dict(title_ar=title1, text_ar=text1, title_en=title2, text_en=text2)
    return dict(title_en=title1, text_en=text1, title_ar=title2, text_ar=text2)

def convert_sheet(book, sheet_name, rows):
    if not rows: return []
    headers = [clean(h) or "" for h in rows[0]]  # trims e.g. "Day " -> "Day"
    lower = [h.lower() for h in headers]
    idx = {h: i for i, h in enumerate(lower)}
    def col(row, *names):
        for n in names:
            if n in idx and idx[n] < len(row):
                return clean(row[idx[n]])
        return None
    section = slugify(sheet_name)
    out, seq = [], 0

    # Unction: database dump. Language is a numeric code; each language is a
    # sequential block of 424 IDs, so position = ((ID-1) % 424) + 1.
    # Codes verified 1 Jan 2027: 1=Arabic, 2=English, 5=French, 9=Korean,
    # 14=Coptic (Unicode), 17=Portuguese. Type: 1=priest, 2=deacon, 3=people.
    if {"id", "type", "language", "prayer"} <= set(lower):
        CODE_FIELD = {"1": "text_ar", "2": "text_en", "5": "text_fr",
                      "9": "text_ko", "14": "text_cop", "17": "text_pt"}
        ROLE = {"1": "priest", "2": "deacon", "3": "people"}
        groups, order = {}, []
        for row in rows[1:]:
            raw_id, text = col(row, "id"), col(row, "prayer")
            if raw_id is None:
                continue
            try:
                pos = int(float(raw_id))
            except ValueError:
                continue
            pos = ((pos - 1) % 424) + 1
            if pos not in groups:
                groups[pos] = {"role": "prayer"}; order.append(pos)
            code = (col(row, "language") or "").split(".")[0]
            field = CODE_FIELD.get(code)
            if field and text:
                groups[pos][field] = text
            t = (col(row, "type") or "").split(".")[0]
            if t in ROLE:
                groups[pos]["role"] = ROLE[t]
        out = []
        for pos in sorted(order):
            g = groups[pos]
            if not any(g.get(k) for k in ("text_en", "text_ar", "text_cop", "text_fr", "text_ko", "text_pt")):
                continue
            role = g.pop("role", "prayer")
            out.append(record(book, "unction-of-the-sick", pos, role=role, **g))
        return out

    for row in rows[1:]:
        if not any(clean(c) for c in row):
            continue
        audio = col(row, "audio", "audio_ref", "audio link", "link")
        cop_title = col(row, "coptic title", "title_cop", "العنوان القبطي")
        cop_text = col(row, "coptic", "coptic prayer", "text_cop", "القبطي", "قبطي")
        extras = dict(
            title_zh=col(row, "chinese title", "title_zh", "中文標題"),
            text_zh=col(row, "chinese", "中文", "traditional chinese", "繁體中文", "text_zh", "zh"),
            title_yue=col(row, "cantonese title", "title_yue", "廣東話標題"),
            text_yue=col(row, "cantonese", "廣東話", "jyutping", "粵語拼音", "粵語", "text_yue", "yue"),
            audio_ref_yue=col(row, "cantonese audio", "audio_ref_yue", "廣東話錄音", "粵語錄音"),
        )

        # Synaxarium: Index / Day / Month / English / العربية
        if "english" in idx and ("العربية" in idx or "arabic" in idx):
            seq += 1
            day, month = col(row, "day"), col(row, "month")
            label = " ".join(x for x in [month, day] if x) or None
            out.append(record(book, slugify(label or sheet_name), seq, role="synaxarium",
                              title_en=label, text_en=col(row, "english"),
                              title_ar=label, text_ar=col(row, "العربية", "arabic"),
                              title_cop=cop_title, text_cop=cop_text, audio_ref=audio, **extras))
            continue

        # Real paired layout: Title/prayer/Title/prayer (duplicate headers),
        # or Title/who is praying/Prayer x2 (St Cyril). Use positions.
        if lower[:2] == ["title", "prayer"] and len(row) >= 4:
            seq += 1
            fields = pair_assign(clean(row[0]), clean(row[1]), clean(row[2]), clean(row[3]))
            role = "title" if not (fields.get("text_en") or fields.get("text_ar")) else "prayer"
            out.append(record(book, section, seq, role=role, audio_ref=audio, **extras, **fields))
            continue
        if lower[:3] == ["title", "who is praying", "prayer"] and len(row) >= 6:
            seq += 1
            fields = pair_assign(clean(row[0]), clean(row[2]), clean(row[3]), clean(row[5]))
            who_raw = clean(row[1]) or clean(row[4]) or ""
            who = who_raw.lower()
            role = next((r for r in ("priest", "deacon", "people") if who.startswith(r)), "prayer")
            if not (fields.get("text_en") or fields.get("text_ar") or fields.get("title_en") or fields.get("title_ar")) and who_raw:
                # Rubric stored in the "who is praying" column (St Cyril).
                fields = dict(text_en=None if is_arabic(who_raw) else who_raw,
                              text_ar=who_raw if is_arabic(who_raw) else None)
                role = "rubric"
            out.append(record(book, section, seq, role=role, audio_ref=audio, **extras, **fields))
            continue
        # Two-column books: Prayer + unnamed col2 (Funeral/Home: AR|EN;
        # Wedding: EN|AR), Psalmody Arabic-title|English-title. Script-assign.
        if len([h for h in headers if h]) <= 2 and clean(row[0]) is not None or (len(headers) <= 8 and headers and headers[0] and headers[0].lower() == "prayer" and len(row) >= 2):
            cells = [clean(c) for c in row[:2]]
            if any(cells):
                seq += 1
                fields = pair_assign(None, cells[0], None, cells[1] if len(cells) > 1 else None)
                out.append(record(book, section, seq, audio_ref=audio, **extras, **fields))
                continue

        # Paired Title/Prayer + Title.1/Prayer.1
        if "title" in idx and "prayer" in idx and ("title.1" in idx or "prayer.1" in idx):
            seq += 1
            fields = pair_assign(col(row, "title"), col(row, "prayer"),
                                 col(row, "title.1"), col(row, "prayer.1"))
            role = "title" if not (fields.get("text_en") or fields.get("text_ar")) else "prayer"
            out.append(record(book, section, seq, role=role, title_cop=cop_title,
                              text_cop=cop_text, audio_ref=audio, **extras, **fields))
            continue

        # English/Arabic, Prayer/Arabic, Prayer/Unnamed: 1, Title/Arabic variants
        en_text = col(row, "english", "prayer", "text_en", "en")
        ar_text = col(row, "arabic", "العربية", "unnamed: 1", "unnamed:1", "text_ar", "ar")
        en_title = col(row, "title", "title_en", "english title")
        ar_title = col(row, "title_ar", "arabic title", "العنوان")
        if en_text or ar_text or en_title or ar_title:
            # Script check: swap if the "English" side is actually Arabic.
            if is_arabic(en_text) and not is_arabic(ar_text):
                en_text, ar_text = ar_text, en_text
                en_title, ar_title = ar_title, en_title
            seq += 1
            out.append(record(book, section, seq, title_en=en_title, text_en=en_text,
                              title_ar=ar_title, text_ar=ar_text,
                              title_cop=cop_title, text_cop=cop_text, audio_ref=audio, **extras))
            continue

        # Generic fallback: first two non-empty text cells, script-assigned.
        cells = [clean(c) for c in row if clean(c)]
        if cells:
            seq += 1
            fields = pair_assign(None, cells[0], None, cells[1] if len(cells) > 1 else None)
            out.append(record(book, section, seq, audio_ref=audio, **extras, **fields))

    return [r for r in out if any(r[k] for k in
            ("title_en", "text_en", "title_ar", "text_ar", "title_cop", "text_cop", "title_zh", "text_zh", "title_yue", "text_yue"))]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", default="data/source")
    ap.add_argument("--out", default="data/generated/books.json")
    args = ap.parse_args()
    source, out_path = Path(args.source), Path(args.out)
    records, found, missing, seen_slugs = [], [], [], set()
    files = list(source.glob("*.xlsx")) if source.exists() else []
    canonical = {}
    for f, s in BOOK_FILES.items():
        canonical.setdefault(s, f)
    for slug, filename in canonical.items():
        if slug in seen_slugs:
            continue
        path = next((p for p in files if p.name.lower() == filename), None)
        if path is None:
            # An alias filename for the same slug may still match.
            aliases = [f for f, s in BOOK_FILES.items() if s == slug]
            path = next((p for p in files if p.name.lower() in aliases), None)
        if path is None:
            missing.append((filename, slug))
            continue
        seen_slugs.add(slug)
        found.append(path.name)
        wb = load_workbook(path, read_only=True, data_only=True)
        for ws in wb.worksheets:
            rows = [list(r)[:8] for r in ws.iter_rows(values_only=True)]
            records.extend(convert_sheet(slug, ws.title, rows))
    out_dir = out_path.parent
    out_dir.mkdir(parents=True, exist_ok=True)
    by_book = {}
    for r in records:
        by_book.setdefault(r["book_slug"], []).append(r)
    index = {}
    for slug, recs in sorted(by_book.items()):
        (out_dir / f"{slug}.json").write_text(
            json.dumps(recs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        index[slug] = len(recs)
    (out_dir / "index.json").write_text(json.dumps(index, indent=2), encoding="utf-8")
    # Combined file kept for tooling; app loads per-book files.
    out_path.write_text(json.dumps(records, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {len(records)} records from {len(found)} workbook(s) to {out_path}")
    for slug, n in sorted(index.items()):
        print(f"  {slug}: {n}")
    if missing:
        print("Missing workbooks (place in %s): %s" % (source, ", ".join(f for f, _ in missing)))

if __name__ == "__main__":
    main()
