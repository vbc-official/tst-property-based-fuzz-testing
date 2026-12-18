import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
