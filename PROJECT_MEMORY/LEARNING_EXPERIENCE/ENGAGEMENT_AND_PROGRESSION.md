# Anatomia Atlas — Ethical Engagement & Progression (Session 16)

## Philosophy
Reward genuine anatomical curiosity and mastery without manipulative streaks, countdown timers, urgency banners, or punitive loss mechanics.

## Storage & Backward Compatibility
- Persisted locally in `localStorage` under existing key `anatomia_user_progress_v1` (`src/services/progressService.ts`).
- Optional fields added to `UserProgress` (`src/types/anatomy.ts`):
  - `completedJourneys?: string[]`
  - `recentStructures?: RecentStructureEntry[]` (capped at 12 most recent)
  - `lastActive?: { speciesId: string; structureId?: string; at: string }`
- Existing saved user records hydrate without migration breakage.

## Pure XP & Mastery Rank Calculation
`computeProgressionSummary(progress)` computes deterministic XP purely from educational actions:
- Explored structure: `+10 XP`
- Guided stage completed: `+25 XP`
- Lesson completed: `+50 XP`
- Correct quiz answer: `+15 XP`
- Guided journey completed: `+120 XP`
- Achievement unlocked: `+75 XP`

### Mastery Ranks (`MASTERY_RANKS`, localized EN/FR/AR)
1. **Observer** (`0 XP`)
2. **Student** (`150 XP`)
3. **Explorer** (`450 XP`)
4. **Anatomist** (`900 XP`)
5. **Specialist** (`1,600 XP`)
6. **Curator** (`2,600 XP`)

## Non-Blocking Feedback
- `src/components/ProgressionToast.tsx` displays calm compositor-animated confirmations (`role="status"`, auto-dismiss 4.8s) when a learner completes a Guided Journey or unlocks an achievement.
