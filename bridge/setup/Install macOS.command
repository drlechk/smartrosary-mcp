#!/bin/bash
set -u
export PATH="/opt/homebrew/bin:/usr/local/bin:/Applications/Codex.app/Contents/Resources:$PATH"
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then
  echo 'Node.js 22+ required. https://nodejs.org/'
  exit 1
fi
exec node ./install.cjs
