# Visual Quality and Anatomical Realism Standards

## 3D Labeling, Leader Lines & Cross-Section Readability (Session 8)
- Selected structure labels must **never** be silently dropped when rotating, zooming, panning, resizing, or slicing with a clipping plane.
- Render crisp SVG leader lines connecting the projected 3D anchor dot (`anchorX`, `anchorY`) to a safe-margin clamped card (dashed line when clipped or off-screen).
- Display a persistent top-start RTL-safe Selected Structure readout badge (`showSelectedBadge`, disabled during unanswered `identify-3d` quizzes) opposite the top-end hover/tour banner.
- When a clipping plane is active (Human `sagittal` / `coronal` / `axial`), display a subtle wireframe cut-plane outline and filter raycast hits on the invisible clipped half so deep internal structures remain clickable.
- Human skin uses `'human-skin'` surface variant (`roughness: 0.68`, `clearcoat: 0.08`, `sheen: 0.18`); selected tissue structures use teal emissive lift (`0.28`).
- **Quality-Preserving Performance Separation (Session 9)**: `PerformanceProfile` (`eco` | `balanced` | `high`) governs resource budgets only (GLB LRU buffer cache, hover throttle, Human decode concurrency, damping, idle preload). It never alters anatomical mesh completeness, scientific accuracy, texture fidelity, or localization; GLB-backed species update pixel ratio and shadows in-place without reloading geometry when `QualityLevel` changes.

## Acceptable Realism Bar
- **Mammals (Dog, Cat, future mammals)**: Real scan-reconstructed or veterinary-sculpted multi-layer GLBs aligned to a single coordinate frame (`Y` up, floor `y = 0`, facing `-Z`, animal's left `-X`, metric scale). Do NOT substitute primitive procedural blobs for mammalian species when real open-license models exist.
- **Fish (Salmon)**: High-detail morphometric lofted geometry with rayed 3D fins, W-shaped myomeres, scale clearcoat texture, and aligned internal organs — honestly labeled `educational-schematic`.

## Layer Coherence & Alignment
- Skeleton, muscles, organs, and integument must belong to the same species and share one registration frame so outer layers cleanly enclose inner layers with zero severe interpenetration or floating parts.
- External skin uses subtle sheen (`roughness: 0.9, sheen: 0.3`) and clean Fresnel ghost transparency (`opacity: 0.38` for skin, `0.25` for internal layers) during dissection.
- Selected parts show a crisp teal rim shader (`vec3(0.10, 0.72, 0.66)`) and subtle emissive lift; related neighbors highlight in amber (`0xd97706`).

## Materials & Surface Shading
- **Bone**: Matte warm ivory (`#F0E6D2`, `roughness: 0.86`).
- **Muscle**: Varied crimson/ochre tones (`#943229`–`#BA5A48`, `roughness: 0.72, sheen: 0.25`) enhanced by the procedural GLSL `_fibre` fascicle striation & pearl aponeurosis shader (`materials.ts`).
- **Organs**: Slightly satin tissue finish (`roughness: 0.6, clearcoat: 0.06`) with distinct organ hues (heart `#94322B`, liver `#6B2A21`, lungs `#E3A3A0`, brain `#E0B9AF`, spleen `#6B2D46`, kidneys `#7A3428`).
- **Lighting**: Neutral studio environment (`RoomEnvironment`, `environmentIntensity: 0.58`), warm hemisphere/key directional light, cool fill light, soft contact shadow, and subtle floor grid on `#F1F5F9` backdrop.

## Detail-Level Differentiation
- **Beginner**: Grouped macro-structures with clearer, gently tinted `beginnerGroupColor` materials, concise plain-language text, and minimal leader pins (selected structure only).
- **Intermediate**: Anatomical subdivisions (e.g., cervical/thoracic/lumbar regions, muscle groups, distinct organs), relationships, clinical notes, and up to 5 landmark pins.
- **Advanced**: Individual bones (e.g., atlas, axis, clavicle, individual sternebrae/vertebrae groups), individual muscles, brain subdivisions, scientific Latin names, origin/insertion/innervation notes, and `minMeshLevel: 'advanced'` meshes (hyoid, os penis, clavicle).

## Editorial Plates
- Scientific plates (`src/assets/images/*_anatomy_plate_*.jpg`) use pale off-white/slate studio backgrounds, crisp cutaway rendering, zero embedded text/labels/watermarks, and 4:3 framing.

## Visual Inspection Requirements
Before calling any species "visually verified", inspect in a real browser from multiple angles (`iso`, `left`, `right`, `front`, `top`):
1. Complete creature (skin on & ghosted).
2. Isolated skeleton, muscles, and organs.
3. All three detail levels (`beginner`, `intermediate`, `advanced`).
4. Exploded view & single-structure selection.
5. French LTR and Arabic RTL interfaces (verify unmirrored 3D specimen).
