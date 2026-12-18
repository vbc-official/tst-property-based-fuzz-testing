#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
