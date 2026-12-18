# Skill 14: Anatomical Completeness Audit

## Description
Audit a creature's actual 3D GLB/procedural geometry against expected organ systems and upstream build scripts before claiming anatomical completeness or updating educational metadata.

## Instructions
1. Decode every system GLB (including Meshopt/Draco compression) and list every mesh name, vertex/triangle count, bounding box, and transform.
2. Check upstream build/segmentation scripts (if available) to classify every mesh's true provenance: scan/CT-segmented, MRI template, illustrative landmark-modeled, or mixed.
3. Run 6-direction triangle raycast visibility checks (`front`, `back`, `left`, `right`, `top`, `bottom`) for deep internal organs (e.g., heart, trachea, kidneys) to detect occlusion by enclosing organs (e.g., lungs without a cardiac notch).
4. Cross-check every mesh against the creature's asset-mapping table and hierarchy definitions across Cardiovascular, Respiratory, Digestive, Urinary, Endocrine/Reproductive, Skeletal, Muscular, and External systems.
5. Classify every expected anatomical structure into one of four honest categories: **real geometry correctly integrated**, **real geometry occluded/misintegrated**, **missing geometry**, or **documented limitation** (e.g., merged meshes).
6. Correct any mislabeled `accuracyStatus` fields (never label mixed or illustrative meshes as scan-reconstructed).

## Expected Result
A ground-truth completeness matrix distinguishing actual 3D geometry from metadata, plus concrete root causes for any hidden or missing organs.

## Validation Criteria
- Every mesh in every GLB is accounted for with zero unmapped meshes or bad target IDs.
- Deep internal organs are verified for raycast visibility from standard views.
- Every missing or merged sub-structure is explicitly recorded as a limitation rather than faked with placeholder JSON or inaccurate primitives.
