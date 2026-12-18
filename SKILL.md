---
name: tst-property-based-fuzz-testing
description: >-
  Use when: Testing parsers, serializers, encoders/decoders, pricing/math engines, or state machines. Uncovers subtle edge cases, parser crashes, and invariant violations using property-based testing (fast-check, Hypothesis) and fuzzing with automatic counterexample shrinking. Produces: Property-based test suite covering key domain invariants. | Kích hoạt khi cần: Tìm lỗi biên bằng Property-Based Testing và Fuzz Testing - Phát hiện lỗi biên tinh vi, crash bộ phân tích cú pháp và vi phạm bất biến bằng property-based testing (fast-check, Hypothesis) cùng fuzzing tự động thu gọn phản ví dụ..
---

# Finding Edge-Case Bugs with Property-Based and Fuzz Testing (Tìm lỗi biên bằng Property-Based Testing và Fuzz Testing)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-property-based-fuzz-testing`
> **VI Summary:** Phát hiện lỗi biên tinh vi, crash bộ phân tích cú pháp và vi phạm bất biến bằng property-based testing (fast-check, Hypothesis) cùng fuzzing tự động thu gọn phản ví dụ.

## 1. When to Use / Khi nào kích hoạt
- Testing parsers, serializers, encoders/decoders, pricing/math engines, or state machines.
- Verifying algebraic invariants such as round-trip symmetry, idempotency, commutativity, or conservation laws.
- Hardening input validation against malformed, extreme, or adversarial inputs.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Specify universal properties that must hold for all valid inputs rather than hand-picking a few examples.
- Rely on automatic shrinking to reduce failing random inputs to the minimal counterexample.
- Persist every discovered counterexample as a deterministic regression test or seed.
- Bound input generators tightly enough to explore interesting states rather than spending 99% of runs on invalid rejections.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Function/System** | Pure function, parser, serializer, or stateful model under test. |
| **Invariants** | Properties that must always hold (e.g., `decode(encode(x)) == x`, `total >= 0`, `sorted(xs)`). |
| **Input Domain** | Valid types, ranges, character sets, and structural constraints for generators. |
| **PBT Library** | `fast-check` (JS/TS), `hypothesis` (Python), `proptest` (Rust), or `rapid` (Go). |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Round-Trip Law: `parse(format(x))` must equal `x` (modulo canonical normalization).
- Idempotency Law: Applying normalization or deduplication twice must equal applying it once.
- Seed Reproducibility: Every failure report must print the exact seed/path needed to replay it.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Re-implementing the exact same buggy logic inside the test assertion (tautological property).
- [!] Over-filtering generators with `assume`/`filter`, causing the framework to give up or run slowly.
- [!] Ignoring shrunk counterexamples instead of adding them as permanent regression examples.

### Verification Checklist
- [ ] Property-based test suite covering key domain invariants.
- [ ] Custom domain generators modeling valid and boundary inputs.
- [ ] Explicit regression examples for any counterexamples discovered.
- [ ] Bounded CI runtime configuration with deterministic seed logging.
