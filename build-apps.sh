#!/bin/sh
# Rebuild the two open pieces from their own repositories, set up to live at /meadow/ and /pond/.
# Run from this folder after changing Meadow or Pond:  sh build-apps.sh
set -e
here=$(cd "$(dirname "$0")" && pwd)
for app in meadow pond; do
  src="${APPS_DIR:-$HOME/Development}/$app"
  (cd "$src" && npx vite build --base="/$app/" --outDir "$here/$app" --emptyOutDir --logLevel warn)
  echo "built $app from $src ($(git -C "$src" rev-parse --short HEAD))"
done
