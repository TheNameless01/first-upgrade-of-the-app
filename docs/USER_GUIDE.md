# User Guide

Welcome to **Anatomia Atlas** — an interactive 3D anatomy atlas designed for progressive exploration across seven species, three learning depths, and three languages (`English`, `Français`, `العربية`).

## 1. Choosing Your Learning Depth

Available in the header/home/explorer/settings at all times:

- **Beginner:** Simplified top-level groups, plain explanations, and color-coded landmarks.
- **Intermediate:** Anatomical regions, intermediate subdivisions, and clinical/functional context.
- **Advanced:** Full fine-grained nomenclature (`1,653` selectable Human structures, distal skeletal/vascular/nervous branches, and advanced procedural subdivisions on Salmon & Frog).

Changing your learning level adapts **both** the selectable structure hierarchy in the 3D Explorer and the explanations/terminology shown in lessons and quizzes.

## 2. Exploring in 3D

Open **Open explorer** (or select any species and click **Explore in 3D**) to enter the specimen studio.

### Exploration Modes

1. **Guided assembly:** Steps progressively through four living layers:
   - Stage 1: **Skeleton** (structural scaffold)
   - Stage 2: **Muscles** (movement & attachments)
   - Stage 3: **Internal organs** (viscera, circulation, nervous & lymphatic pathways)
   - Stage 4: **Skin & exterior** (outer integument & landmarks)
2. **Free layers:** Independently set **Skeleton**, **Muscles**, **Internal organs**, or **Skin & exterior** to **Visible**, **Ghost** (translucent), or **Hidden**, or click **Isolate** on a layer. Drag the **Dissection slider** (`0%`–`100%`) to sweep smoothly from bone to exterior skin.
3. **Interactive dissection:** Click individual structures directly on the 3D mesh or pick them from the searchable trilingual **Anatomical hierarchy** tree.

### Structure Inspection Controls

When any structure is selected, the right drawer displays its description, primary function, anatomical location, educational significance, and source verification status, along with quick actions:

- **Recenter:** Frames the camera on the selected structure.
- **Isolate:** Fades/hides surrounding meshes so the structure stands out clearly.
- **Translucent / Hide / Restore all:** Manage local mesh occlusion without resetting the scene.
- **Hierarchy navigation:** Jump up to parent groups or drill down into finer subdivisions.

### Camera, Variants, and Clipping Planes

- **Camera presets:** `3/4`, `Front`, `Back`, `Left`, `Right`, `Top`, `Bottom`, and `Recenter`.
- **Exploded view slider:** Separates layered systems outward radially for clear spatial inspection.
- **Human-specific controls:** Switch between **Male** / **Female** anatomical variants, filter by **13 Human subsystems** (`All subsystems`, skeletal, articular, muscular, cardiovascular, lymphatic, nervous, respiratory, digestive, urinary, endocrine, reproductive, integumentary), and toggle **Sagittal**, **Coronal**, or **Axial** clipping planes with a position slider.
- **3D labels & Guided tour:** Toggle floating leader callouts in the viewport or launch a species tour.

## 3. Learning Center & Guided Journeys

- **Learning Center (`Learn`):** Browse **210** structured lessons (`30` per species) filtered by species, system, and level. Every lesson pairs an objective, prerequisite, explanation, key terminology, concrete example, species-specific insight, common misconception, 3D activity, key takeaways, and academic references — plus clickable **Structures covered** buttons that jump straight into the 3D Explorer.
- **Guided Anatomical Journeys:** Open one of **8** curated multi-step journeys (from *"Inside the Human Body"* to *"Four Chambers of the Ruminant"* and *"Built for Speed"*). Each step asks a discovery question and includes **Show in 3D** to spotlight the exact structure in context.

## 4. Quizzes & Mistake Review

Open **Quizzes & Challenges** to practice **216** assessments across:

- **3D identification:** Click directly on the requested bone, muscle, or organ on the interactive 3D viewport alongside the question.
- **Multiple choice, matching pairs, sequence ordering, and short answers.**
- **Modes:** Practice **By level**, attempt a **Cumulative exam**, or focus exclusively with **Review mistakes** (tracks previously missed questions automatically).

## 5. Progress Tracking & Ethical Mastery

Open **Progress** to see your local-only learning history (`localStorage`, no account or tracking):

- **Mastery Ranks:** Advance organically through **Observer** (`0 XP`) → **Student** (`150 XP`) → **Explorer** (`450 XP`) → **Anatomist** (`950 XP`) → **Specialist** (`1,700 XP`) → **Curator** (`2,800 XP`) from genuinely explored structures, completed lessons, finished journeys, and quiz answers — with zero streaks or penalty timers.
- **Export / Reset:** Download your complete study history as `anatomia-progress.json` or reset at any time.

## 6. Languages & Performance Preferences

- **Languages:** Switch between **English** (`en`), **Français** (`fr`), and **العربية** (`ar`, full RTL interface mirroring while keeping 3D anatomical left/right coordinates intact).
- **Display & Performance (`Settings`):** Configure **3D Quality** (`Low`, `Medium`, `High`) and **Performance profile** (`Eco`, `Balanced`, `High`) independently from your learning level.

## 7. Adaptive Piano Soundtrack (`Music`)

- **Opt-In by Default:** Soundtrack playback starts turned **Off** so nothing plays unexpectedly on first visit. Click the **Music** control in the header (or the **Soundtrack** section in **Settings**) to opt in.
- **Automatic Mode:** Smoothly adapts the piano atmosphere to your active section — mysterious **Discovery** (*The Unknown*) in Home, Species, 3D Explorer, and Guided Journeys; warm, relaxed **Learning** (*The Study*) in the Learning Center and Progress; and sparse minimal **Quiet Focus** during Quizzes — while preserving your active mood when opening Settings.
- **Manual Override, Pause & Mute:** Switch to **Manual** mode to lock a chosen mood across navigation, adjust volume (`0%–100%`), mute/unmute, or pause/disable at any time without navigation overriding your preference.
- **Score Archive Status:** Original multi-track MIDI compositions and mastering specs are bundled under [`public/audio/`](../public/audio/PROVENANCE.md); if studio `.ogg`/`.m4a`/`.mp3` master renders are not yet placed in those folders, the player reports **Recording pending** gracefully without interrupting 3D exploration.

---

← Back to [README](../README.md) · Next: [Architecture](ARCHITECTURE.md) · [Screenshots](SCREENSHOTS.md)
