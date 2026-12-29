#!/bin/sh
# Run from a committed checkout with the Starlane Cloudflare account selected.
set -eu
cd "$(dirname "$0")/.."
git diff --quiet HEAD -- . || {
  echo "Commit public changes before deploying." >&2
  exit 1
}
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
# .gitattributes keeps tools, hidden files and GitHub verification out of the site.
git archive HEAD > "$dir/site.tar"
mkdir "$dir/site"
tar xf "$dir/site.tar" -C "$dir/site"
# Serve the same static snapshot on both hosts. Avoid a generic SPA fallback
# for missing files, especially for ad platform crawlers and invalid invites.
if [ ! -f "$dir/site/404.html" ]; then
  printf '%s\n' '<!doctype html><title>Page not found</title><h1>Page not found</h1><a href="/">Starlane</a>' > "$dir/site/404.html"
fi
for path in index.html app-ads.txt privacy.html terms.html bestie/index.html ig/index.html; do
  if [ ! -s "$dir/site/$path" ]; then
    echo "Missing or empty public file: $path" >&2
    exit 1
  fi
done
cmp app-ads.txt "$dir/site/app-ads.txt"
revision=$(git rev-parse HEAD)
cd "$dir"
wrangler pages deploy site --project-name joystarlane --branch main --commit-hash "$revision"
