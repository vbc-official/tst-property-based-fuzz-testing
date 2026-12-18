#!/usr/bin/env python3
"""Python runner and input validator for tst-property-based-fuzz-testing."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "106",
  "slug": "tst-property-based-fuzz-testing",
  "title": "Finding Edge-Case Bugs with Property-Based and Fuzz Testing",
  "description": "Uncovers subtle edge cases, parser crashes, and invariant violations using property-based testing (fast-check, Hypothesis) and fuzzing with automatic counterexample shrinking.",
  "category": "Testing, Debugging & Quality",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Target Function/System",
      "detail": "Pure function, parser, serializer, or stateful model under test."
    },
    {
      "field": "Invariants",
      "detail": "Properties that must always hold (e.g., `decode(encode(x)) == x`, `total >= 0`, `sorted(xs)`)."
    },
    {
      "field": "Input Domain",
      "detail": "Valid types, ranges, character sets, and structural constraints for generators."
    },
    {
      "field": "PBT Library",
      "detail": "`fast-check` (JS/TS), `hypothesis` (Python), `proptest` (Rust), or `rapid` (Go)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Identify High-Value Properties and Oracles",
      "actions": [
        "Choose applicable property patterns: round-trip (`decode(encode(x)) === x`), idempotency (`f(f(x)) === f(x)`), oracle comparison (new vs reference implementation), or structural invariants.",
        "Define explicit preconditions so generators produce meaningful domain inputs."
      ]
    },
    {
      "stepTitle": "Design Domain-Specific Generators (Arbitraries)",
      "actions": [
        "Compose built-in arbitraries (`fc.record`, `st.builds`, `st.text`) to model valid domain objects.",
        "Ensure edge values (0, -0, NaN, Infinity, empty strings, surrogate pairs, leap years) are included in generator weights."
      ]
    },
    {
      "stepTitle": "Run Property Suites with Fixed Replay Support",
      "actions": [
        "Run with sufficient iterations (e.g., 100-500 runs in CI, higher locally) and log the seed on failure.",
        "Use stateful/model-based testing commands for sequences of API calls or state transitions."
      ]
    },
    {
      "stepTitle": "Shrink Counterexamples and Add Regression Seeds",
      "actions": [
        "Let the framework shrink any failure to the smallest failing input.",
        "Promote the shrunk counterexample into an explicit `@example` / unit test case so it always runs first."
      ]
    },
    {
      "stepTitle": "Tune Runtime Budget for CI",
      "actions": [
        "Configure deterministic timeouts and iteration counts so CI remains fast and predictable.",
        "Keep heavy fuzzing profiles behind an environment flag or nightly job."
      ]
    }
  ],
  "rules": [
    "Round-Trip Law: `parse(format(x))` must equal `x` (modulo canonical normalization).",
    "Idempotency Law: Applying normalization or deduplication twice must equal applying it once.",
    "Seed Reproducibility: Every failure report must print the exact seed/path needed to replay it."
  ],
  "pitfalls": [
    "Re-implementing the exact same buggy logic inside the test assertion (tautological property).",
    "Over-filtering generators with `assume`/`filter`, causing the framework to give up or run slowly.",
    "Ignoring shrunk counterexamples instead of adding them as permanent regression examples."
  ],
  "checklist": [
    "Property-based test suite covering key domain invariants.",
    "Custom domain generators modeling valid and boundary inputs.",
    "Explicit regression examples for any counterexamples discovered.",
    "Bounded CI runtime configuration with deterministic seed logging."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def export_markdown_report(payload: Dict[str, Any], out_path: Path) -> None:
    """Write a complete Markdown audit and checklist report to disk."""
    validation = validate_payload(payload)
    sections = [
        render_runbook(payload),
        "",
        "## Readiness Assessment",
        f"- Ready: {validation['ready']}",
        f"- Readiness Score: {validation['readinessPercent']}%",
        f"- Missing Fields: {', '.join(validation['missingFields']) or 'None'}",
        "",
        "## Key Rules & Guardrails",
    ]
    for rule in SKILL_SPEC["rules"]:
        sections.append(f"- {rule}")
    sections.append("")
    sections.append("## Common Pitfalls")
    for pitfall in SKILL_SPEC["pitfalls"]:
        sections.append(f"- {pitfall}")
    out_path.write_text("\n".join(sections) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
