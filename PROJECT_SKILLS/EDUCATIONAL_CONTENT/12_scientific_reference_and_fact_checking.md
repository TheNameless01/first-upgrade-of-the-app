# Skill 12 — Scientific Reference and Fact Checking

## Purpose
Ground all educational content in authentic, verifiable anatomy textbooks, recognized nomenclatures, and peer-reviewed sources.

## When to Use
When authoring new species content, verifying claims, or replacing raw internal provenance tags with academic citations.

## Step-by-Step Workflow
1. Prefer established references: *Terminologia Anatomica (FIPAT)*, *Nomina Anatomica Veterinaria (ICVGAN)*, *Gray's Anatomy*, *Miller's Anatomy of the Dog*, *Barone*, *Dyce/Sack/Wensing*, *König & Liebich*, *Kardong*, *Bone & Moore*, *Helfman et al.*
2. Never invent edition numbers, page numbers, DOIs, or URLs.
3. Keep asset/source provenance in `src/anatomy/manifest.ts` (developer layer), not inside learner prose.
4. Flag uncertain or species-variable facts transparently.

## Quality Requirements
- Every lesson includes verified `references[]`.
- Zero raw internal identifiers (`z-anatomy`, `vet atlas`, `ovcanatomy`, `bodyparts3d`) as learner citations.

## Common Mistakes
- Citing internal app names or 3D file repositories as scientific textbooks.
- Fabricating DOIs or asserting unverified histological details.

## Validation
Confirm `30/30` reference coverage per species via `node scripts/audit-educational-content.mjs`.

## Expected Deliverables
Verified lesson `references[]` in FR and AR matching `SCIENTIFIC_REFERENCES_POLICY.md`.
