#!/bin/sh
# Rebuild the open pieces from their own repositories, set up to live at /meadow/, /pond/ and /game-console/.
# Run from this folder after changing any of them:  sh build-apps.sh
set -e
here=$(cd "$(dirname "$0")" && pwd)
for app in meadow pond; do
  src="${APPS_DIR:-$HOME/Development}/$app"
  (cd "$src" && npx vite build --base="/$app/" --outDir "$here/$app" --emptyOutDir --logLevel warn)
  echo "built $app from $src ($(git -C "$src" rev-parse --short HEAD))"
done

# Game Console is a Next.js app (pocket-study): its play edition (no recorder) exports as a static site.
src="${APPS_DIR:-$HOME/Development}/pocket-study"
(cd "$src" && PLAY_BASE_PATH=/game-console npm run --silent build:play >/dev/null)
rm -rf "$here/game-console" && cp -R "$src/.next-play" "$here/game-console"
echo "built game-console from $src ($(git -C "$src" rev-parse --short HEAD))"
