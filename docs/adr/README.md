# Architecture decision records

Immutable decision records for Perfpal. An accepted ADR is not edited to change its decision —
a later ADR supersedes or amends it (the affected ADR keeps a status pointer). Read the ADR
before citing it; this index is only a map.

| ADR | Title | Status | Date |
|---|---|---|---|
| [ADR-0001](ADR-0001-parser-strategy.md) | Parser Strategy — tree-sitter-first behind a parser-agnostic IR | Accepted (founder-approved) | 2026-08-23 |
| [ADR-0002](ADR-0002-visualization.md) | Visualization Approach — hand-rolled deterministic SVG, zero chart dependencies | Accepted (founder-approved) | 2026-08-23 |
| [ADR-0003](ADR-0003-language-order.md) | Language Order — C → Rust → Python → JS → TS → C++ | Accepted (founder direction) | 2026-09-25 |
| [ADR-0004](ADR-0004-cross-language-deferral.md) | Cross-Language Linking — a separate milestone after the language sequence | Accepted (founder direction) | 2026-09-25 |
| [ADR-0005](ADR-0005-evidence-publish-gate.md) | Evidence-First Publish Gate — no release before benchmark + verified showcase | Accepted (founder direction) | 2026-09-25 |
| [ADR-0006](ADR-0006-shipping-scope.md) | Shipping Scope at Beta — T0 distribution + T2 packaging; signing (T1) deferred to GA | Accepted (founder direction) | 2026-09-25 |
| [ADR-0007](ADR-0007-python-tier-strategy.md) | Python Tier Strategy — AST + binding awareness (not bytecode, not C) | Accepted (founder-approved) | 2026-09-25 |
| [ADR-0008](ADR-0008-map-idiom-decision.md) | Map Idiom Decision (R4 gate) | Proposed — superseded in part by ADR-0009 | 2026-10-17 |
| [ADR-0009](ADR-0009-atlas-core.md) | Perfpal Atlas — entry-flow core, fixed page, supporting weight strip | Accepted (founder ratification) | 2026-10-23 |
| [ADR-0010](ADR-0010-declarative-animation.md) | Declarative animation over the static SVG (ADR-0002 amendment) | Accepted (founder ratification) | 2026-10-23 |
| [ADR-0011](ADR-0011-js-ts-backend.md) | JS/TS backends — tree-sitter grammars, grammar-boundary language tokens, one minor schema bump | Accepted (founder-approved) | 2026-10-24 |
| [ADR-0012](ADR-0012-atlas-story-companion.md) | Atlas Story remains a companion; no in-report graduation in v1 | Accepted (founder decision; D5 superseded by ADR-0014) | 2026-10-26 |
| [ADR-0013](ADR-0013-atlas-branch-reconciliation.md) | Reconcile the Atlas Story branch with main before further Atlas work | Accepted direction C; overridden by the founder (merge executed in v0.4.0) | 2026-10-26 |
| [ADR-0014](ADR-0014-in-report-atlas-story.md) | The Atlas Story is embedded in `report.html` | Accepted (founder decision) | 2026-10-27 |
| [ADR-0015](ADR-0015-artifact-consolidation.md) | Consolidate the report artifacts and unify their style | Accepted (polish-report H3) | 2026-10-28 |
