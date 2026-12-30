#!/bin/sh
# Rebuild the open pieces from their own repositories, set up to live at /meadow/, /pond/, /wind-study/, /word-koi/, /mini-dj/, /toggles/ and /game-console/.
# VITE_RECORDER=off leaves the record buttons out of Wind Study; the other pieces ignore it.
# Run from this folder after changing any of them:  sh build-apps.sh
set -e
here=$(cd "$(dirname "$0")" && pwd)
for app in meadow pond wind-study mini-dj; do
  src="${APPS_DIR:-$HOME/Development}/$app"
  (cd "$src" && VITE_RECORDER=off npx vite build --base="/$app/" --outDir "$here/$app" --emptyOutDir --logLevel warn)
  echo "built $app from $src ($(git -C "$src" rev-parse --short HEAD))"
done

# Word Koi has three public pages and its own build for them (branch pond-footer).
src="${APPS_DIR:-$HOME/Development}/word-koi"
(cd "$src" && npm run --silent build:site >/dev/null)
rm -rf "$here/word-koi" && cp -R "$src/dist-site" "$here/word-koi"
echo "built word-koi from $src ($(git -C "$src" rev-parse --short HEAD))"

# Game Console is a Next.js app (pocket-study): its play edition (no recorder) exports as a static site.
src="${APPS_DIR:-$HOME/Development}/pocket-study"
(cd "$src" && PLAY_BASE_PATH=/game-console npm run --silent build:play >/dev/null)
rm -rf "$here/game-console" && cp -R "$src/.next-play" "$here/game-console"
echo "built game-console from $src ($(git -C "$src" rev-parse --short HEAD))"

# Toggles (fun-toggles) has no build step: copy the pages and what they load, without the tools.
src="${APPS_DIR:-$HOME/Development}/fun-toggles"
rm -rf "$here/toggles" && mkdir "$here/toggles"
(cd "$src" && git archive HEAD) | tar -x -C "$here/toggles" --exclude=tools --exclude=.gitignore --exclude=README.md
echo "built toggles from $src ($(git -C "$src" rev-parse --short HEAD))"
