"""Generate public/postal.json from a Japan Post nationwide UTF-8 ZIP.

Download the ZIP from:
https://www.post.japanpost.jp/service/search/zipcode/download/utf-zip.html

Pass the publication date shown on that page:
python3 scripts/generate-postal.py /path/to/utf_ken_all.zip 2026-11-30

The archive for 2026-11-30 has SHA-256
a091fca4727f031abdf17235f6835984de6e4a8f14b053e9c5424d6aa1108cf4.
"""

import argparse
import csv
from datetime import date
import io
import json
from pathlib import Path
import zipfile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("archive", type=Path)
parser.add_argument("publication_date", type=date.fromisoformat)
args = parser.parse_args()

addresses = {}
with zipfile.ZipFile(args.archive) as archive:
    with archive.open("utf_ken_all.csv") as file:
        for row in csv.reader(io.TextIOWrapper(file, encoding="utf-8-sig", newline="")):
            postal_code = row[2]
            prefecture, municipality, town = row[6:9]
            if town in ("以下に掲載がない場合", municipality + "一円"):
                town = ""
            candidates = addresses.setdefault(postal_code, [])
            address = [prefecture, municipality, town]
            if address not in candidates:
                candidates.append(address)

if len(addresses) < 110_000:
    parser.error("Expected the nationwide dataset")

output = Path(__file__).resolve().parents[1] / "public" / "postal.json"
output.write_text(
    json.dumps({"date": args.publication_date.isoformat(), "addresses": addresses},
               ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n",
    encoding="utf-8",
)
