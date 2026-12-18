#!/usr/bin/env bash
# Builds the store upload: only the files the extension uses, with manifest.json at the zip root.
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(python3 -c 'import json; print(json.load(open("manifest.json"))["version"])')
mkdir -p dist
out="dist/NesTab-v$version.zip"
rm -f "$out"
zip -qrX "$out" manifest.json popup.html popup.js style.css icons
echo "$out"
