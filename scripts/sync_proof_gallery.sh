#!/usr/bin/env bash
# Regenerate assets/proof-gallery/playbooks-data.js for the embedded /proof/ page,
# pinned to the same thirdbrain-full release tag and skill set as data/catalogue.json.
# Option B policy: the interactive gallery is public at /proof/; the 4-page QA Buyer
# Dossier PDF stays on Skool only (--data-only emits only playbooks-data.js).
# Usage: scripts/sync_proof_gallery.sh [--no-push] [VAULT]
set -euo pipefail
cd "$(dirname "$0")/.."
PUSH=1
if [[ "${1:-}" == "--no-push" ]]; then PUSH=0; shift; fi
VAULT="${1:-/mnt/d/OBS/brncx-skills}"
GEN="$VAULT/20-COMPANY/50-MARKETING/05-PRODUCTION/bob-proof-gallery/scripts/build_proof_gallery.py"
[[ -d "$VAULT" && -f "$GEN" ]] || { echo "missing source: $VAULT or $GEN" >&2; exit 1; }

if [[ -n "$(git status --porcelain -- assets/proof-gallery)" ]]; then
  echo "assets/proof-gallery/ has uncommitted changes; commit or discard them first" >&2; exit 1
fi
if (( PUSH )); then git pull --ff-only --quiet; fi

rm -rf assets/proof-gallery
python3 "$GEN" --vault "$VAULT" --out-dir "$PWD/assets/proof-gallery" \
  --release-tag latest --catalogue "$PWD/data/catalogue.json" --data-only

# Guard Option B: never publish a PDF into the docs site
if find assets/proof-gallery -name '*.pdf' | grep -q .; then
  echo "ERROR: PDF found in assets/proof-gallery/ (PDFs are Skool-only)" >&2; exit 1
fi

scripts/build.sh
if command -v mkdocs > /dev/null; then mkdocs build --strict --quiet
else uv run --quiet --no-project --with-requirements requirements.txt mkdocs build --strict --quiet; fi

git add -A assets/proof-gallery reports
if git diff --cached --quiet; then echo "no changes"; exit 0; fi
git diff --cached --stat | tail -1
git commit --quiet -m "Sync interactive Proof Gallery"
if (( PUSH )); then git push --quiet && echo "pushed; the Pages workflow deploys in about 2 minutes"
else echo "committed, not pushed"; fi
