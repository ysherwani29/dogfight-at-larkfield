#!/bin/sh
# Rebuilds house.js from the plan and the furniture in this folder. Needs only Node.js.
set -e
cd "$(dirname "$0")"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
node build.js "$tmp/house.js"
node layers.js "$tmp/house.js" ../house.js
node --check ../house.js
echo "built house.js"
