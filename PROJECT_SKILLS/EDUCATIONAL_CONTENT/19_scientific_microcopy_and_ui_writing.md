# Skill 19 — Scientific Microcopy and UI Writing

## Purpose
Ensure navigation, buttons, tooltips, empty states, loading indicators, error messages, and settings sound like a cohesive, polished academic product.

## When to Use
When editing `src/i18n/locales/{fr,ar}/common.json` or any visible text inside `src/components/*.tsx`.

## Step-by-Step Workflow
1. Keep buttons, badges, and nav labels concise, scannable, and free of long academic prose.
2. Replace developer phrasing ("cache GLB", "structures indexées", "manifeste PWA", "PASS/FAIL") with natural learner-focused wording.
3. Translate internal failures into calm, actionable user guidance (no stack traces or raw codes).
4. Keep FR and AR UI labels consistent with terminology used inside lessons and quizzes.

## Quality Requirements
- Zero hardcoded English debug strings in FR/AR UI views.
- Consistent capitalization, punctuation, and tone across all views.

## Common Mistakes
- Putting paragraph-length explanations inside tooltips or toolbar buttons.
- Leaving untranslated English strings inside status cards (e.g., `SettingsView` summary).

## Validation
Audit `src/i18n/locales/{fr,ar}/common.json` and grep `src/components/*.tsx` for unlocalized strings.

## Expected Deliverables
Polished, concise, localized FR/AR UI copy across the entire application.
