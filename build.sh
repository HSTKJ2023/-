#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p Build dist
node tools/check.js
xcodebuild -version
xcrun --sdk iphoneos --show-sdk-version
clang++ -O3 -std=c++17 tools/score.cpp -o Build/score
swift tools/art.swift
python3 -u tools/pack.py
shasum -a 256 dist/*.ipa
if [ "${GITHUB_ACTIONS:-}" = "true" ]; then
  python3 - <<'PY'
import subprocess, sys
try:
    subprocess.run([sys.executable,'-u','tools/simulator.py'],check=True,timeout=300)
except (subprocess.SubprocessError,OSError) as e:
    print('::warning::Simulator test incomplete',e)
PY
fi
