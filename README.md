# Finding Edge-Case Bugs with Property-Based and Fuzz Testing (Tìm lỗi biên bằng Property-Based Testing và Fuzz Testing)

> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-property-based-fuzz-testing` | **License:** MIT

- **EN:** Uncovers subtle edge cases, parser crashes, and invariant violations using property-based testing (fast-check, Hypothesis) and fuzzing with automatic counterexample shrinking.
- **VI:** **Tìm lỗi biên bằng Property-Based Testing và Fuzz Testing** - Phát hiện lỗi biên tinh vi, crash bộ phân tích cú pháp và vi phạm bất biến bằng property-based testing (fast-check, Hypothesis) cùng fuzzing tự động thu gọn phản ví dụ.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Finding Edge-Case Bugs with Property-Based and Fuzz Testing** (**Tìm lỗi biên bằng Property-Based Testing và Fuzz Testing**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Testing parsers, serializers, encoders/decoders, pricing/math engines, or state machines.
- Verifying algebraic invariants such as round-trip symmetry, idempotency, commutativity, or conservation laws.
- Hardening input validation against malformed, extreme, or adversarial inputs.

**Sample Prompts (EN / VI):**
- *"Use `tst-property-based-fuzz-testing` to execute Finding Edge-Case Bugs with Property-Based and Fuzz Testing for my current project."*
- *"Áp dụng skill `tst-property-based-fuzz-testing` (Tìm lỗi biên bằng Property-Based Testing và Fuzz Testing) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Finding Edge-Case Bugs with Property-Based and Fuzz Testing."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Specify universal properties that must hold for all valid inputs rather than hand-picking a few examples.
- Rely on automatic shrinking to reduce failing random inputs to the minimal counterexample.
- Persist every discovered counterexample as a deterministic regression test or seed.
- Bound input generators tightly enough to explore interesting states rather than spending 99% of runs on invalid rejections.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Function/System** | Pure function, parser, serializer, or stateful model under test. |
| **Invariants** | Properties that must always hold (e.g., `decode(encode(x)) == x`, `total >= 0`, `sorted(xs)`). |
| **Input Domain** | Valid types, ranges, character sets, and structural constraints for generators. |
| **PBT Library** | `fast-check` (JS/TS), `hypothesis` (Python), `proptest` (Rust), or `rapid` (Go). |

**Sample JSON Payload (`input.json`):**
```json
{
  "Target Function/System": "<Pure function, parser, serializer, or stateful m>",
  "Invariants": "<Properties that must always hold (e.g., `decode(>",
  "Input Domain": "<Valid types, ranges, character sets, and structu>",
  "PBT Library": "<`fast-check` (JS/TS), `hypothesis` (Python), `pr>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Identify High-Value Properties and Oracles
  - Choose applicable property patterns: round-trip (`decode(encode(x)) === x`), idempotency (`f(f(x)) === f(x)`), oracle comparison (new vs reference implementation), or structural invariants.
  - Define explicit preconditions so generators produce meaningful domain inputs.

### Step 2: Design Domain-Specific Generators (Arbitraries)
  - Compose built-in arbitraries (`fc.record`, `st.builds`, `st.text`) to model valid domain objects.
  - Ensure edge values (0, -0, NaN, Infinity, empty strings, surrogate pairs, leap years) are included in generator weights.

### Step 3: Run Property Suites with Fixed Replay Support
  - Run with sufficient iterations (e.g., 100-500 runs in CI, higher locally) and log the seed on failure.
  - Use stateful/model-based testing commands for sequences of API calls or state transitions.

### Step 4: Shrink Counterexamples and Add Regression Seeds
  - Let the framework shrink any failure to the smallest failing input.
  - Promote the shrunk counterexample into an explicit `@example` / unit test case so it always runs first.

### Step 5: Tune Runtime Budget for CI
  - Configure deterministic timeouts and iteration counts so CI remains fast and predictable.
  - Keep heavy fuzzing profiles behind an environment flag or nightly job.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Round-Trip Law: `parse(format(x))` must equal `x` (modulo canonical normalization).
- Idempotency Law: Applying normalization or deduplication twice must equal applying it once.
- Seed Reproducibility: Every failure report must print the exact seed/path needed to replay it.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Re-implementing the exact same buggy logic inside the test assertion (tautological property).
- [!] Over-filtering generators with `assume`/`filter`, causing the framework to give up or run slowly.
- [!] Ignoring shrunk counterexamples instead of adding them as permanent regression examples.

### Verification Checklist
- [ ] Property-based test suite covering key domain invariants.
- [ ] Custom domain generators modeling valid and boundary inputs.
- [ ] Explicit regression examples for any counterexamples discovered.
- [ ] Bounded CI runtime configuration with deterministic seed logging.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/tst-property-based-fuzz-testing.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\tst-property-based-fuzz-testing` (Windows) or `~/.gemini/config/plugins/tst-property-based-fuzz-testing` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/tst-property-based-fuzz-testing/` into `.agents/skills/tst-property-based-fuzz-testing` or `.claude/skills/tst-property-based-fuzz-testing`.

### Repository Layout / Cấu trúc tệp
```text
tst-property-based-fuzz-testing/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/tst-property-based-fuzz-testing/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
