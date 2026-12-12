#!/bin/sh
# Convert figures/<name>.svg to latex/<name>.pdf at the SVG's own size, with headless Chrome.
# Usage: sh tools/svg2pdf.sh <name> <width_pt> <height_pt>      (set CHROME to the browser binary if needed)
R="$(cd "$(dirname "$0")/.." && (pwd -W 2>/dev/null || pwd))"
C="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
mkdir -p "$R/work"
printf '<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:%spt %spt;margin:0}html,body{margin:0}svg{display:block}</style></head><body>' "$2" "$3" > "$R/work/$1.html"
cat "$R/figures/$1.svg" >> "$R/work/$1.html"; printf '</body></html>' >> "$R/work/$1.html"
"$C" --headless=new --disable-gpu --no-pdf-header-footer --user-data-dir="$R/work/chrome_profile" --print-to-pdf="$R/latex/$1.pdf" "file:///$R/work/$1.html" 2>&1 | grep -i written
