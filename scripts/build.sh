#!/usr/bin/env bash
# Build a standalone TikZ figure: PDF + PNG next to the .tex, aux/log removed.
# Usage: build.sh path/to/figure.tex [dpi=110]
set -o pipefail
tex="$1"; dpi="${2:-110}"
[ -f "$tex" ] || { echo "no such file: $tex" >&2; exit 2; }
dir=$(cd "$(dirname "$tex")" && pwd); base=$(basename "$tex" .tex)
cd "$dir" || exit 2
if ! pdflatex -interaction=nonstopmode -halt-on-error "$base.tex" > "$base.buildlog" 2>&1; then
  echo "LaTeX failed. First error:" >&2
  grep -n -A4 -m1 '^!' "$base.buildlog" >&2
  rm -f "$base.aux"
  exit 1
fi
pdftoppm -png -r "$dpi" -singlefile "$base.pdf" "$base"
rm -f "$base.aux" "$base.log" "$base.buildlog"
pdfinfo "$base.pdf" 2>/dev/null | grep 'Page size'
echo "built: $dir/$base.pdf and $dir/$base.png"
