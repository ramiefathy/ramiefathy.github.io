"""Rebuild Kodachromes' asset inventory from the local deck, ledger and image bytes.

Requires Pillow and NumPy. No network access, image writes, or clinical adjudication.
Run with --check to verify the committed inventory without rewriting it.
"""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image

APP = Path(__file__).resolve().parents[1] / "site/public/apps/dermpath-kodachromes"
OUTPUT = APP / "asset-manifest.json"
LEDGER = APP / "ATTRIBUTION.md"
APPENDIX = "## Distributed file digests that differ from the source records"

# Caption-to-figure checks against the cited primary publications. Never infer a
# specimen diagnosis from the answer key, the study topic or a filename.
SOURCE_CHECKS = {
    "PMC9397042": ("2", "Genital folliculosebaceous cystic hamartoma"),
    "PMC13092328": ("2", "Apocrine hidrocystoma"),
    "PMC11290594": ("4", "Schwannoma"),
}
CHECKED_ASSETS = {
    "mcq-sec01-01": "PMC9397042",
    "app-plate-098": "PMC13092328",
    "mcq-sec01-02": "PMC13092328",
    "mcq-sec14-02": "PMC11290594",
    "mcq-final-18": "PMC11290594",
}
# The following identifiers are explicit in deck captions. Compound plates
# retain their separate source identifiers instead of assuming a single article.
CAPTION_FIGURES = {
    "prior-093": "3",
    "app-plate-130": "3",
    "app-plate-173": "1 and 2",
    "app-plate-072": "PMC9140982 Fig 3 and PMC10969394 Fig 2c",
    "app-plate-117": "PMC12551105 Fig 12 and PMC13359855 Fig 2B",
    "v03-043-pmc4124686-f2": "PMC13251494 Fig 1B and PMC13605222 Fig 2c–d, 2g–h",
}


def figure_info(key, source):
    checked = CHECKED_ASSETS.get(key)
    if checked and checked in source:
        figure, diagnosis = SOURCE_CHECKS[checked]
        return figure, "publication caption", diagnosis
    if key in CAPTION_FIGURES:
        return CAPTION_FIGURES[key], "deck caption", None
    # Some historic identifiers and raw stain labels survived replacements.
    # Retain figure identifiers only if the article identifier agrees.
    match = re.search(r"-(pmc\d+).*?-(fig-?\d+|f\d+)$", key)
    if match and match[1].upper() in source:
        return match[2], "asset identifier", None
    return None, None, None


def deck_records(deck, ledger):
    fields = {field["id"]: field["file"] for item in deck if item["t"] == "img" for field in item["fields"]}
    records = {}
    for item in deck:
        if item["t"] == "qa":
            for row in item["fieldsMeta"]:
                key = row["id"]
                records[key] = ("study", fields[key], row, item["title"])
            for row in item["cmpMeta"]:
                key = row["id"]
                records[key] = ("comparison", "assets/cmp/" + key + ".jpg", row, row["cmpTitle"])
        if item["t"] == "mcq_a":
            field = item["field"]
            records[field["id"]] = ("review", field["file"], item["provenance"], item["entity"])
    # Include distributed files even if a lesson never selects them.
    for line in ledger.splitlines():
        if not line.startswith("- **cmp-"):
            continue
        key, path = re.search(r"\*\*(cmp-[^*]+)\*\* \(`([^`]+)`\)", line).groups()
        if key not in records:
            row = {
                "sourceUrl": re.search(r"Source: (.+?)\. Framing:", line)[1],
                "sha256": re.search(r"SHA-256: `([a-f0-9]{64})`", line)[1],
                "cropApplied": re.search(r"Framing: (.+?)\. SHA-256", line)[1],
            }
            records[key] = ("comparison", path, row, None)
    return records


def inventory():
    source = (APP / "index.html").read_text()
    deck, _ = json.JSONDecoder().raw_decode(source.split("const S=", 1)[1])
    ledger = LEDGER.read_text().split(APPENDIX)[0]
    doi_by_pmc = dict(re.findall(r"\((PMC\d+), DOI: `([^`]+)`\)", ledger))
    records = deck_records(deck, ledger)
    assets, captions, thumbnails = {}, {}, []
    for key, (group, path, row, topic) in sorted(records.items()):
        image_path = APP / path
        url = row.get("sourcePage") or row["sourceUrl"]
        pmc = re.search(r"PMC\d+", url)
        figure, basis, diagnosis = figure_info(key, url)
        label = row.get("fieldLabel", "")
        crop = row.get("derivativeChange") or {}
        original = row.get("originalSha256")
        recorded = row["sha256"]
        if recorded not in ledger:
            raise ValueError(f"{key} has no corresponding recorded digest in the ledger")
        with Image.open(image_path) as image:
            gray = image.convert("L").resize((128, 128), Image.Resampling.LANCZOS)
            thumbnails.append(np.asarray(gray, dtype=np.float64).ravel())
        captions[key] = "".join(html.unescape(row.get("caption") or "").casefold().split()).strip(".")
        assets[key] = {
            "id": key, "file": path, "set": group, "inDeck": path in source,
            "sourceUrl": url, "doi": row.get("doi") or (doi_by_pmc.get(pmc[0]) if pmc else None),
            "figure": figure, "figureBasis": basis,
            "panel": label if re.search(r"\b[Pp]anels? [A-Za-z]\b|\b[Ll]eft:", label) else None,
            "crop": crop.get("crop_box_pixels") or row.get("cropApplied"),
            "sourceDiagnosis": diagnosis, "deckTopic": topic,
            "teachingPurpose": {"study": "Study", "comparison": "Differential comparison",
                                "review": "Review only"}[group],
            "reviewStatus": "mismatch" if key == "mcq-sec01-01" else "pending",
            "originalSha256": original,
            "originalStatus": ("unavailable" if not original else "crop source" if crop.get("source_sha256") == original
                               else "unresolved" if original != recorded else "recorded"),
            "recordedSha256": recorded, "servedSha256": hashlib.sha256(image_path.read_bytes()).hexdigest(),
            "reuse": [],
        }

    paths = [row["file"] for row in assets.values()]
    files = {str(p.relative_to(APP)) for p in (APP / "assets").rglob("*") if p.is_file()}
    if set(paths) != files or len(paths) != len(files):
        raise ValueError(f"Asset records are missing or duplicated: {set(paths) ^ files}")

    # A screen, not a claim of image independence. Crops can have low pixel
    # correlation, so also flag matching source captions for manual inspection.
    correlation = np.corrcoef(thumbnails)
    keys = list(assets)
    for i, key in enumerate(keys):
        left = assets[key]
        for j in range(i):
            other = keys[j]
            right = assets[other]
            score = float(correlation[i, j])
            if left["servedSha256"] == right["servedSha256"]:
                kind = "identical"
            elif score >= 0.97:
                kind = "near-duplicate"
            elif (left["sourceUrl"] == right["sourceUrl"] and captions[key] and captions[key] == captions[other]
                  and (left["set"] != right["set"] or left["set"] == "review")):
                kind = "shared-caption"
            else:
                continue
            for a, b in ((left, right), (right, left)):
                a["reuse"].append({"id": b["id"], "kind": kind, "correlation": round(score, 5)})
    return {"version": 1, "assets": assets}


def with_appendix(result):
    lines = [LEDGER.read_text().split(APPENDIX)[0].rstrip(), "", APPENDIX, "",
             "| Field | Served SHA-256 |", "| --- | --- |"]
    for row in result["assets"].values():
        if row["recordedSha256"] != row["servedSha256"]:
            lines.append(f"| `{row['id']}` | `{row['servedSha256']}` |")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    result = inventory()
    if args.check:
        if result != json.loads(OUTPUT.read_text()) or with_appendix(result) != LEDGER.read_text():
            raise SystemExit("Kodachrome inventory is out of date. Inspect changes before rebuilding.")
    else:
        OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n")
        LEDGER.write_text(with_appendix(result))
    print(f"{len(result['assets'])} images reconciled with the inventory.")
