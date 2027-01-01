#!/usr/bin/env python3
"""Batch-translate Coptic Reader HK book content EN -> zh-Hant + Cantonese.

Uses the stored custom.gemini credential via dynamic_credentials surrogate
(no key in code/logs). Resumable: results cached in
data/generated/translations/<slug>.json keyed by section|seq|hash.
Jyutping is generated deterministically from the Cantonese text with the
`jyutping` pip package when available (pip install jyutping).

Usage:
  python3 scripts/translate-books.py [--book agpeya ...] [--workers 6]
      [--batch-chars 6000] [--limit-records N] [--merge] [--report]
"""
import argparse, hashlib, json, os, re, sys, threading, time
import urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor, as_completed

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

try:
    import jyutping as jyutping_lib
except Exception:
    jyutping_lib = None

ROOT = os.path.join(os.path.dirname(__file__), "..")
GEN = os.path.join(ROOT, "data", "generated")
TRANS = os.path.join(GEN, "translations")
MODEL = "gemini-3.5-flash-lite"
PRIORITY = ["engagement", "bathing-prayer", "home-blessings", "wedding",
            "psalmody", "baptism", "unction", "agpeya", "funeral",
            "liturgy", "synaxarium"]

PROMPT = """You are translating Coptic Orthodox liturgical texts for a Hong Kong church reader app.
For each item, translate the English into:
- "zh": Traditional Chinese as written in Hong Kong (zh-Hant), reverent church register.
- "yue": written Cantonese (廣東話書面語 with Cantonese particles/wording where natural), same meaning, reverent.
Rules: preserve meaning faithfully; keep names consistent (God=上帝/天主 use 上帝, Lord=主, Christ=基督, Holy Spirit=聖靈, Theotokos/Virgin Mary=聖母瑪利亞, priest=神父/祭司 use 神父, deacon=執事, Amen=阿們, Alleluia=哈利路亞, liturgy=禮儀, Agpeya=時辰祈禱).
Keep line breaks. Do not add commentary. If an item is only a rubric/instruction (e.g. "Priest:", "People:"), translate it briefly.
Return ONLY a JSON array, one object per item, same order: [{"i": <id>, "zh": "...", "yue": "..."}]

Items:
"""

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

def gemini(prompt, retries=5):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
    body = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json",
                             "maxOutputTokens": 16384},
    }).encode()
    delay = 5
    for attempt in range(retries):
        req = urllib.request.Request(url, data=body,
                                     headers={"Content-Type": "application/json"}, method="POST")
        add_surrogate_to_request(req, "custom.gemini",
                                 allowed_hosts=["generativelanguage.googleapis.com"])
        try:
            with urllib.request.build_opener(NoRedirect()).open(req, timeout=180) as resp:
                data = read_json_response(resp)
            return data["candidates"][0]["content"]["parts"][0]["text"]
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 503) and attempt < retries - 1:
                time.sleep(delay); delay *= 2; continue
            raise RuntimeError(f"Gemini HTTP {e.code}: {e.read().decode(errors='replace')[:300]}")
        except Exception:
            if attempt < retries - 1:
                time.sleep(delay); delay *= 2; continue
            raise

YUE_FALLBACK = {"嘅": "ge3", "唔": "m4", "係": "hai6", "喺": "hai2", "咁": "gam3",
                "啲": "di1", "佢": "keoi5", "哋": "dei6", "冇": "mou5", "嚟": "lai4",
                "嘢": "je5", "咗": "zo2", "嗰": "go2", "呢": "ni1", "邊": "bin1",
                "乜": "mat1", "攞": "lo2", "睇": "tai2", "俾": "bei2", "畀": "bei2",
                "諗": "nam2", "知": "zi1", "噉": "gam2", "嗱": "naa4", "啦": "laa1",
                "呀": "aa3", "喇": "laa3", "囉": "lo3", "啫": "ze1", "㗎": "gaa3",
                "嚿": "gau6", "𠮶": "go2", "𡁵": "ge3", "攰": "gui6", "瞓": "fan3"}

def to_jyutping(text):
    if not text or jyutping_lib is None:
        return None
    out = []
    for ch in text:
        if ch.isspace():
            out.append(" ")
        elif "\u4e00" <= ch <= "\u9fff":
            got = jyutping_lib.get(ch)
            out.append(got[0] if got and got[0] else YUE_FALLBACK.get(ch, ch))
            out.append(" ")
        else:
            out.append(ch)
    return re.sub(r" +", " ", "".join(out)).strip()

def split_text(text, limit=3500):
    if len(text) <= limit:
        return [text]
    parts, cur = [], ""
    for para in re.split(r"(\n+)", text):
        if len(cur) + len(para) > limit and cur:
            parts.append(cur); cur = para
        else:
            cur += para
    if cur:
        parts.append(cur)
    # hard-split any still-too-long part on sentence ends
    final = []
    for p in parts:
        while len(p) > limit:
            cut = max(p.rfind(". ", 0, limit), p.rfind(" ", 0, limit))
            if cut < limit // 2:
                cut = limit
            final.append(p[:cut + 1]); p = p[cut + 1:]
        final.append(p)
    return final

def record_key(r):
    h = hashlib.sha1(((r.get("title_en") or "") + "\x00" + (r.get("text_en") or "")).encode()).hexdigest()[:10]
    return f"{r.get('section_key')}|{r.get('sequence_index')}|{h}"

def load_cache(slug):
    f = os.path.join(TRANS, f"{slug}.json")
    if os.path.exists(f):
        return json.load(open(f, encoding="utf-8"))
    return {}

def save_cache(slug, cache):
    os.makedirs(TRANS, exist_ok=True)
    f = os.path.join(TRANS, f"{slug}.json")
    tmp = f + ".tmp"
    json.dump(cache, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
    os.replace(tmp, f)

def translate_book(slug, workers, batch_chars, limit_records):
    records = json.load(open(os.path.join(GEN, f"{slug}.json"), encoding="utf-8"))
    cache = load_cache(slug)
    todo = []
    for idx, r in enumerate(records):
        if not (r.get("text_en") or r.get("title_en")):
            continue
        if record_key(r) in cache:
            continue
        todo.append(idx)
    if limit_records:
        todo = todo[:limit_records]
    print(f"[{slug}] {len(records)} records, cached {len(cache)}, to translate {len(todo)}", flush=True)
    if not todo:
        return records, cache
    # Build items: (record_idx, field, chunk_idx, text)
    items = []
    for idx in todo:
        r = records[idx]
        if r.get("title_en"):
            items.append((idx, "title", 0, r["title_en"]))
        if r.get("text_en"):
            for ci, chunk in enumerate(split_text(r["text_en"])):
                items.append((idx, "text", ci, chunk))
    batches, cur, cur_chars = [], [], 0
    for it in items:
        if cur and cur_chars + len(it[3]) > batch_chars:
            batches.append(cur); cur, cur_chars = [], 0
        cur.append(it); cur_chars += len(it[3])
    if cur:
        batches.append(cur)
    print(f"[{slug}] {len(items)} items in {len(batches)} batches", flush=True)

    results = {}  # (idx, field, chunk) -> (zh, yue)
    lock = threading.Lock()
    done = [0]
    def run_batch(batch):
        payload = [{"i": n, "en": it[3]} for n, it in enumerate(batch)]
        text = gemini(PROMPT + json.dumps(payload, ensure_ascii=False))
        try:
            arr = json.loads(text, strict=False)
        except json.JSONDecodeError:
            # one repair retry with smaller instruction
            text = gemini(PROMPT + json.dumps(payload, ensure_ascii=False) +
                          "\nReturn strictly valid JSON only, escaping all quotes and newlines.")
            arr = json.loads(text, strict=False)
        by_i = {int(o["i"]): o for o in arr}
        out = {}
        for n, it in enumerate(batch):
            o = by_i.get(n)
            if o and (o.get("zh") or o.get("yue")):
                out[(it[0], it[1], it[2])] = (o.get("zh"), o.get("yue"))
        return out
    failed = 0
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(run_batch, b): b for b in batches}
        for fut in as_completed(futs):
            try:
                with lock:
                    results.update(fut.result())
                    done[0] += 1
                    if done[0] % 10 == 0 or done[0] == len(batches):
                        print(f"[{slug}] batches {done[0]}/{len(batches)}", flush=True)
            except Exception as e:
                failed += 1
                print(f"[{slug}] batch failed: {e}", file=sys.stderr, flush=True)
    # Assemble complete records only
    assembled = 0
    for idx in todo:
        r = records[idx]
        entry = {}
        ok = True
        if r.get("title_en"):
            got = results.get((idx, "title", 0))
            if not got: ok = False
            else: entry["title_zh"], entry["title_yue_text"] = got
        if ok and r.get("text_en"):
            chunks = split_text(r["text_en"])
            zh_parts, yue_parts = [], []
            for ci in range(len(chunks)):
                got = results.get((idx, "text", ci))
                if not got: ok = False; break
                zh_parts.append(got[0] or ""); yue_parts.append(got[1] or "")
            if ok:
                entry["text_zh"] = "".join(zh_parts)
                entry["text_yue_text"] = "".join(yue_parts)
        if ok and entry:
            # Cantonese field = written Cantonese + Jyutping line(s) appended by UI? Store
            # written Cantonese in *_yue_text and Jyutping in *_yue for reader display.
            entry["title_yue"] = to_jyutping(entry.get("title_yue_text"))
            entry["text_yue"] = to_jyutping(entry.get("text_yue_text"))
            cache[record_key(r)] = entry
            assembled += 1
    save_cache(slug, cache)
    print(f"[{slug}] assembled {assembled}/{len(todo)} (failed batches {failed}); cache now {len(cache)}", flush=True)
    return records, cache

def merge_book(slug, records, cache):
    n = 0
    for r in records:
        entry = cache.get(record_key(r))
        if not entry:
            continue
        for field in ("title_zh", "text_zh", "title_yue", "text_yue",
                      "title_yue_text", "text_yue_text"):
            if entry.get(field):
                r[field] = entry[field]
        n += 1
    f = os.path.join(GEN, f"{slug}.json")
    json.dump(records, open(f, "w", encoding="utf-8"), ensure_ascii=False)
    return n

def report(slugs):
    for slug in slugs:
        records = json.load(open(os.path.join(GEN, f"{slug}.json"), encoding="utf-8"))
        cache = load_cache(slug)
        total = len([r for r in records if r.get("text_en") or r.get("title_en")])
        zh = len([r for r in records if r.get("text_zh") or r.get("title_zh")])
        yue = len([r for r in records if r.get("text_yue") or r.get("title_yue")])
        print(f"{slug}: records {len(records)} translatable {total} zh {zh} ({zh/max(total,1)*100:.1f}%) "
              f"yue/jyutping {yue} ({yue/max(total,1)*100:.1f}%) cached {len(cache)}")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--book", action="append", dest="books")
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--batch-chars", type=int, default=6000)
    ap.add_argument("--limit-records", type=int, default=0)
    ap.add_argument("--merge", action="store_true")
    ap.add_argument("--report", action="store_true")
    args = ap.parse_args()
    slugs = args.books or PRIORITY
    if args.report:
        report(slugs); return
    for slug in slugs:
        records, cache = translate_book(slug, args.workers, args.batch_chars, args.limit_records)
        if args.merge:
            print(f"[{slug}] merged {merge_book(slug, records, cache)} records", flush=True)
    report(slugs)

if __name__ == "__main__":
    main()
