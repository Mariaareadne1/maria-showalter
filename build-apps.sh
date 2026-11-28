#!/bin/sh
# Rebuild the open pieces from their own repositories, set up to live at /meadow/, /pond/ and /handheld/.
# Run from this folder after changing any of them:  sh build-apps.sh
set -e
here=$(cd "$(dirname "$0")" && pwd)
for app in meadow pond; do
  src="${APPS_DIR:-$HOME/Development}/$app"
  (cd "$src" && npx vite build --base="/$app/" --outDir "$here/$app" --emptyOutDir --logLevel warn)
  echo "built $app from $src ($(git -C "$src" rev-parse --short HEAD))"
done

# Handheld is a Next.js app: its play edition (no recorder, links back here) exports as a static site.
src="${APPS_DIR:-$HOME/Development}/pocket-study"
(cd "$src" && PLAY_BASE_PATH=/handheld npm run --silent build:play >/dev/null)
rm -rf "$here/handheld" && cp -R "$src/.next-play" "$here/handheld"
echo "built handheld from $src ($(git -C "$src" rev-parse --short HEAD))"
