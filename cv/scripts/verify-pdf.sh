#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CREATIVE_PDF="$ROOT/output/Khoa_Vo_AI_Creative_Manager_Portfolio_CV.pdf"
IT_PDF="$ROOT/output/Khoa_Vo_IT_Systems_Architect_Portfolio_CV.pdf"
FULL_PDF="$ROOT/output/Khoa_Vo_Full_Portfolio_CV.pdf"

PREVIEW_DIR="$ROOT/output/preview"
PREVIEW_IT_DIR="$ROOT/output/preview-it"

for f in "$CREATIVE_PDF" "$IT_PDF" "$FULL_PDF"; do
  if [ ! -f "$f" ]; then
    echo "ERROR: PDF not found at $f" >&2
    exit 1
  fi
done

echo "=== CREATIVE PDF INFO ==="
pdfinfo "$CREATIVE_PDF"
CREATIVE_PAGES=$(pdfinfo "$CREATIVE_PDF" | awk '/^Pages:/ {print $2}')
if [ "$CREATIVE_PAGES" != "8" ]; then
  echo "FAIL: Expected exactly 8 Creative pages, got $CREATIVE_PAGES" >&2
  exit 2
fi

echo ""
echo "=== CREATIVE ATS TEXT & DIACRITICS ==="
TXT_CREATIVE="$ROOT/output/extracted-creative.txt"
pdftotext "$CREATIVE_PDF" "$TXT_CREATIVE"
for needle in "Võ Nguyễn Đăng Khoa" "Phibious Vietnam" "Procter & Gamble" "MV Pipeline" "Trần Nhuận Vũ" "72 Phép Thể Thao" "Hội An"; do
  if grep -q "$needle" "$TXT_CREATIVE"; then
    echo "  OK: $needle"
  else
    echo "  FAIL/MISSING: $needle" >&2
    exit 3
  fi
done

echo ""
echo "=== IT PDF INFO ==="
pdfinfo "$IT_PDF"
IT_PAGES=$(pdfinfo "$IT_PDF" | awk '/^Pages:/ {print $2}')
if [ "$IT_PAGES" != "6" ]; then
  echo "FAIL: Expected exactly 6 IT pages, got $IT_PAGES" >&2
  exit 4
fi

echo ""
echo "=== IT ATS TEXT & DIACRITICS ==="
TXT_IT="$ROOT/output/extracted-it.txt"
pdftotext "$IT_PDF" "$TXT_IT"
for needle in "Võ Nguyễn Đăng Khoa" "KV-OS v2.5.35" "syno.vndns.net" "tv.vndns.net" "vietc.khoavo.myds.me" "Tiến Dũng Bùi" "Procter & Gamble"; do
  if grep -q "$needle" "$TXT_IT"; then
    echo "  OK: $needle"
  else
    echo "  FAIL/MISSING: $needle" >&2
    exit 5
  fi
done

echo ""
echo "=== FULL PORTFOLIO PDF INFO ==="
pdfinfo "$FULL_PDF"
FULL_PAGES=$(pdfinfo "$FULL_PDF" | awk '/^Pages:/ {print $2}')
if [ "$FULL_PAGES" != "14" ]; then
  echo "FAIL: Expected exactly 14 Combined pages, got $FULL_PAGES" >&2
  exit 6
fi

echo ""
echo "=== FILE SIZES ==="
ls -lh "$CREATIVE_PDF" "$IT_PDF" "$FULL_PDF"

echo ""
echo "=== RENDERING PNG PREVIEWS (150 DPI) ==="
rm -rf "$PREVIEW_DIR" "$PREVIEW_IT_DIR"
mkdir -p "$PREVIEW_DIR" "$PREVIEW_IT_DIR"
pdftoppm -png -r 150 "$CREATIVE_PDF" "$PREVIEW_DIR/page"
pdftoppm -png -r 150 "$IT_PDF" "$PREVIEW_IT_DIR/page"
ls -lh "$PREVIEW_DIR" "$PREVIEW_IT_DIR"
