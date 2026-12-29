#!/bin/sh
# Run from a committed checkout with the Starlane Cloudflare account selected.
set -eu
cd "$(dirname "$0")/.."
git diff --quiet HEAD -- assets bestie ig '*.html' '*.js' '*.css' app-ads.txt || {
  echo "Commit public changes before deploying." >&2
  exit 1
}
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
git archive HEAD -- assets bestie ig index.html terms.html privacy.html app-ads.txt favicon.svg analytics.js app.js locales.js style.css home.css > "$dir/site.tar"
mkdir "$dir/site"
tar xf "$dir/site.tar" -C "$dir/site"
# Serve the same static snapshot on both hosts. Avoid a generic SPA fallback
# for missing files, especially for ad platform crawlers and invalid invites.
printf '%s\n' '<!doctype html><title>Page not found</title><h1>Page not found</h1><a href="/">Starlane</a>' > "$dir/site/404.html"
python3 - "$dir/site" <<'PY'
import sys
from pathlib import Path
root = Path(sys.argv[1])
for file in root.rglob('*.html'):
    html = file.read_text().replace('https://joystarlane.github.io/', 'https://joystarlane.com/')
    if file.name == 'index.html' and file.parent == root:
        html = html.replace('</head>', '<link rel="canonical" href="https://joystarlane.com/">\n</head>')
    file.write_text(html)
PY
cmp app-ads.txt "$dir/site/app-ads.txt"
revision=$(git rev-parse HEAD)
cd "$dir"
wrangler pages deploy site --project-name joystarlane --branch main --commit-hash "$revision"
