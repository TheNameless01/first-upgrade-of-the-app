# Skill 17 — Educational Content Quality Audit

## Purpose
Provide a repeatable automated + editorial QA workflow for all learner-facing text.

## When to Use
After adding a creature, editing locale JSONs, or polishing UI copy.

## Step-by-Step Workflow
1. Run `node scripts/audit-educational-content.mjs --list` to detect technical-language leaks, explanation lengths, and reference coverage.
2. Review candidates in context — distinguish scientific allowlist terms (`polygone de Willis`, `triangles cervicaux`, `nœuds lymphatiques`, `عظم لوح الكتف المثلث`) from real leaks.
3. Audit curriculum continuity, paragraph coherence, FR/AR parity, and 3D `structureId` validity.
4. Run `node scripts/validate-content.mjs` and `tsc --noEmit`.

## Quality Requirements
- `0` real technical-language leaks in learner-facing files (`--strict` exits `0`).
- `100%` of lessons carry genuine academic `references[]`.

## Common Mistakes
- Running blind regex search-and-replace that corrupts legitimate anatomical terms.
- Treating a passing key check as proof of academic writing quality.

## Validation
Record exact before/after metrics in `PROJECT_MEMORY/EDUCATIONAL_CONTENT/CONTENT_QUALITY_AUDIT.md`.

## Expected Deliverables
Clean audit report distinguishing reviewed/rewritten content, scanned content, and untouched items.
