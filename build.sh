#!/usr/bin/env bash
set -euo pipefail
for f in assets/*.webp.b64; do
  base64 -d "$f" > "${f%.b64}"
done
