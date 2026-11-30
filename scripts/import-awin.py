#!/usr/bin/env python3
"""Import the curated GritSkin selection from an Awin ZIP, CSV or CSV.GZ."""

import argparse
import csv
import gzip
import io
import json
import re
import shutil
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
MERCHANTS = {
    "79918": ("Adidas", "Adidas", "www.adidas.mx"),
    "32585": ("Lacoste", "Lacoste", "www.lacoste.com"),
    "128565": ("SmartBuyGlasses", "LentesWorld México", "www.lentesworld.com.mx"),
}
EXCLUDED = re.compile(r"\b(?:guess|mujer(?:es)?|ni[ñn][oa]s?|infantil(?:es)?|women|girls?|kids?|junior)\b", re.I)


@contextmanager
def open_feed(path):
    if path.suffix.lower() == ".zip":
        with ZipFile(path) as archive:
            members = [name for name in archive.namelist() if name.lower().endswith(".csv")]
            if len(members) != 1:
                raise ValueError("Expected one combined Awin CSV inside the ZIP.")
            with archive.open(members[0]) as member:
                reader = csv.DictReader(io.TextIOWrapper(member, encoding="utf-8-sig", newline=""))
                validate_header(reader)
                yield reader
    else:
        opener = gzip.open if path.suffix.lower() == ".gz" else open
        with opener(path, "rt", encoding="utf-8-sig", newline="") as source:
            reader = csv.DictReader(source)
            validate_header(reader)
            yield reader


def validate_header(reader):
    required = {
        "aw_deep_link", "aw_product_id", "merchant_product_id", "merchant_id",
        "product_name", "merchant_category", "merchant_deep_link", "currency", "search_price",
        "merchant_image_url", "aw_image_url",
    }
    missing = required.difference(reader.fieldnames or [])
    if missing:
        raise ValueError("Missing Awin columns: " + ", ".join(sorted(missing)))


def reference(row):
    product_id = row["merchant_product_id"]
    return re.split(r"[-_]", product_id, maxsplit=1)[0] if row["merchant_id"] == "79918" else product_id


def eligible(row, pick):
    merchant = row["merchant_id"]
    name = row["product_name"]
    category = row["merchant_category"]
    destination = urlsplit(row["merchant_deep_link"])
    if destination.scheme != "https" or destination.hostname != MERCHANTS[merchant][2]:
        return False
    if EXCLUDED.search(f"{name} {category} {destination.path}"):
        return False
    if merchant == "79918":
        return category.endswith(("/Hombre", "/Unisex"))
    if merchant == "32585":
        return "/hombre/" in destination.path
    return pick["type"] == "eyewear" and "Para Hombre" in name and category.endswith("Sunglasses")


def preference(row):
    size = row["merchant_product_id"].partition("_")[2]
    return (size not in {"M", "M/L", "MX 8", "MX 8.5", "TALLA ÚNICA"}, row["merchant_product_id"], row["aw_product_id"])


def get_image(row, target):
    for field in ("merchant_image_url", "aw_image_url"):
        url = row[field].strip()
        image_url = urlsplit(url)
        if image_url.scheme != "https" or not image_url.hostname:
            continue
        source = target.with_suffix(".download")
        fetch = subprocess.run(
            ["curl", "-fsSL", "--proto", "=https", "--proto-redir", "=https",
             "--max-time", "18", "--max-filesize", "15000000", "-o", str(source), url],
            capture_output=True,
        )
        if fetch.returncode:
            continue
        info = subprocess.run(
            ["sips", "-g", "format", "-g", "pixelWidth", "-g", "pixelHeight", str(source)],
            capture_output=True, text=True,
        )
        fields = dict(re.findall(r"^\s*(format|pixelWidth|pixelHeight): (\w+)$", info.stdout, re.M))
        if info.returncode or fields.get("format") not in {"jpeg", "png", "webp"}:
            continue
        if min(int(fields.get("pixelWidth", 0)), int(fields.get("pixelHeight", 0))) < 160:
            continue
        conversion = subprocess.run(
            ["sips", "-Z", "800", "-s", "format", "jpeg", "-s", "formatOptions", "85",
             str(source), "--out", str(target)], capture_output=True,
        )
        if conversion.returncode or not target.exists():
            continue
        size = subprocess.check_output(
            ["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(target)], text=True,
        )
        width, height = map(int, re.findall(r"pixel(?:Width|Height): (\d+)", size))
        return width, height, field
    return None


def build_product(pick, row, temp):
    tracking = urlsplit(row["aw_deep_link"])
    query = parse_qs(tracking.query)
    if (tracking.scheme, tracking.hostname, tracking.path) != ("https", "www.awin1.com", "/pclick.php"):
        return None
    if (query.get("a") != ["3132227"] or query.get("m") != [row["merchant_id"]]
            or query.get("p") != [row["aw_product_id"]]):
        return None
    currency = row["currency"].strip()
    amount = row["search_price"].strip()
    try:
        price = Decimal(amount)
    except InvalidOperation:
        return None
    if currency not in {"USD", "MXN"} or not price.is_finite() or price < 0:
        return None
    slug = pick["slug"]
    name_es = row["product_name"].strip().removesuffix(" -").strip()
    image = get_image(row, temp / f"{slug}.jpg")
    if image is None:
        return None
    width, height, source = image
    brand, store, _ = MERCHANTS[row["merchant_id"]]
    return {
        "slug": slug,
        "type": pick["type"],
        "brand": brand,
        "store": store,
        "name": {"es": name_es, "en": pick["name_en"]},
        "url": row["aw_deep_link"],
        "destination": row["merchant_deep_link"],
        "feedPrice": {"amount": amount, "currency": currency},
        "reference": pick["reference"],
        "photo": {"src": f"/images/awin/{slug}.jpg", "width": width, "height": height},
        "imageField": source,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("feed", type=Path)
    parser.add_argument("--selection", type=Path, default=ROOT / "scripts/awin-selection.tsv")
    args = parser.parse_args()

    with args.selection.open(encoding="utf-8", newline="") as source:
        picks = list(csv.DictReader(source, delimiter="\t"))
    for pick in picks:
        if pick["merchant_id"] not in MERCHANTS or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", pick["slug"]):
            parser.error("Unknown merchant or invalid slug in the selection.")
    selected = {(pick["merchant_id"], pick["reference"]): pick for pick in picks}
    if len(selected) != len(picks) or len({pick["slug"] for pick in picks}) != len(picks):
        parser.error("Duplicate merchant references or slugs in the selection.")
    candidates = {}
    with open_feed(args.feed) as rows:
        for row in rows:
            key = (row["merchant_id"], reference(row))
            if key in selected and eligible(row, selected[key]):
                current = candidates.get(key)
                if current is None or preference(row) < preference(current):
                    candidates[key] = row

    with tempfile.TemporaryDirectory(prefix="gritskin-awin-") as work:
        temp = Path(work)
        fashion, eyewear = [], []
        seen_destinations = set()
        with ThreadPoolExecutor(max_workers=12) as workers:
            for offset in range(0, len(picks), 12):
                batch = picks[offset:offset + 12]
                jobs = []
                for pick in batch:
                    if pick["type"] != "eyewear" and len(fashion) >= 42:
                        continue
                    row = candidates.get((pick["merchant_id"], pick["reference"]))
                    if row is None:
                        print(f"Missing eligible feed row: {pick['slug']}")
                        continue
                    jobs.append((pick, workers.submit(build_product, pick, row, temp)))
                for pick, job in jobs:
                    product = job.result()
                    if product is None:
                        print(f"Unavailable image or invalid feed data: {pick['slug']}")
                        continue
                    destination = product["destination"]
                    if destination in seen_destinations:
                        continue
                    group = eyewear if product["type"] == "eyewear" else fashion
                    limit = 8 if group is eyewear else 42
                    if len(group) < limit:
                        group.append(product)
                        seen_destinations.add(destination)

        if len(fashion) != 42 or len(eyewear) != 8:
            parser.error(f"Verified {len(fashion)} of 42 fashion items and {len(eyewear)} of 8 eyewear models; catalog left as-is.")
        products = fashion + eyewear
        images = ROOT / "public/images/awin"
        images.mkdir(parents=True, exist_ok=True)
        for product in products:
            filename = Path(product["photo"]["src"]).name
            shutil.copy2(temp / filename, images / filename)
        target = ROOT / "src/data/awinProducts.json"
        temporary_catalog = target.with_suffix(".json.tmp")
        temporary_catalog.write_text(json.dumps(products, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temporary_catalog.replace(target)
        print(f"Imported {len(products)} products, including {len(eyewear)} eyewear models.")


if __name__ == "__main__":
    main()
