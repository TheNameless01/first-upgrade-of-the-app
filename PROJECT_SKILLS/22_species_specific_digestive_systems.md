# Reusable Skill 22 — Species-Specific Digestive Systems

## Purpose
Ensure comparative herbivores (ruminants vs hindgut fermenters) and carnivores are modeled, mapped, and taught with anatomically accurate digestive topology rather than generic stomach/intestine templates.

## Rules
1. **Ruminants (e.g., Cow, *Bos taurus*)**: Map `rumen`, `reticulum`, `omasum`, and `abomasum` as direct top-level organs visible across all 3 learning levels (avoid zero-level parent container nodes that fail `validate-content.mjs`). Emphasize foregut fermentation sequence (`esophagus -> rumen -> reticulum -> omasum -> abomasum -> small intestine`) and clinical landmarks (reticulum–diaphragm–pericardium for TRP; abomasum for LDA).
2. **Hindgut Fermenters (e.g., Horse, *Equus caballus*)**: Keep the simple stomach distinct and small; expose `cecum`, `large-colon`, and `small-colon` separately. Highlight enzymatic-before-fermentative order (`esophagus -> stomach -> small intestine -> cecum -> large colon -> small colon`), absence of gallbladder, and pelvic-flexure colic risk.
3. **Honest Provenance**: Label real CT/photogrammetry scans separately from landmark-placed illustrative viscera inside both `manifest.ts` and lesson `limitationNote` fields.
