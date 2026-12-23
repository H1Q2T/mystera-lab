#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
node build.cjs
printf 'Built %s/dist/Mystera-Client-Lab.html\n' "$PWD"
