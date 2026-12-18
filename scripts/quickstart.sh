#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="106"
SKILL_SLUG="tst-property-based-fuzz-testing"
REPO_URL="https://github.com/vbc-official/tst-property-based-fuzz-testing.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Target Function/System" "Pure function, parser, serializer, or stateful model under test."
  printf '  - %s: %s\n' "Invariants" "Properties that must always hold (e.g., `decode(encode(x)) == x`, `total >= 0`, `sorted(xs)`)."
  printf '  - %s: %s\n' "Input Domain" "Valid types, ranges, character sets, and structural constraints for generators."
  printf '  - %s: %s\n' "PBT Library" "`fast-check` (JS/TS), `hypothesis` (Python), `proptest` (Rust), or `rapid` (Go)."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Property-based test suite covering key domain invariants."
  printf '%s\n' "2. [ ] Custom domain generators modeling valid and boundary inputs."
  printf '%s\n' "3. [ ] Explicit regression examples for any counterexamples discovered."
  printf '%s\n' "4. [ ] Bounded CI runtime configuration with deterministic seed logging."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
