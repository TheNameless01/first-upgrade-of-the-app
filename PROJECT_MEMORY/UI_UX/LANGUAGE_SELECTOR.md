# Language Selector UI/UX Redesign — Session 15

**Date:** December 20, 2026  
**Status:** Implemented, TypeScript-checked, production-built (`compile_applet` + `lint_applet` passed). Live Chromium visual screenshot QA is `unavailable` in this container.

---

## 1. Problems Replaced

- **`TopBar.tsx`**: Previously rendered a raw native browser `<select>` element that broke the clinical dark-slate aesthetic, rendered inconsistent OS dropdown chrome, and offered poor touch/RTL presentation.
- **`SettingsView.tsx`**: Previously squeezed the language picker into a cramped 4-column grid alongside Level, Quality, and Performance Profile.
- **`I18nProvider.tsx`**: Previously updated language state before lazy-loaded locale bundles finished fetching, allowing a brief flash of untranslated keys when switching to an uncached locale.

---

## 2. New Design (`src/components/LanguageSelector.tsx`)

Single reusable, accessible React component supporting two intentional variants with **zero country flags or emojis** and native endonyms (`English`, `Français`, `العربية`):

1. **`variant="header"` (`TopBar.tsx`)**:
   - Compact trigger button displaying `Globe` icon, active native endonym, and rotating `ChevronDown`.
   - Floating popover panel anchored with logical CSS (`end-0`) so it stays inside viewport bounds in both LTR (`en`/`fr`) and RTL (`ar`).
   - Width: `w-[min(14rem,calc(100vw-2rem))]` with `min-h-[44px] sm:min-h-[40px]` touch targets.
   - Each row displays native label (with `lang={opt.code}`, `dir={opt.dir}`, and `.font-arabic-label` on `العربية`), subtle mono locale code (`EN` / `FR` / `AR`), and teal `Check` indicator for the active locale.
2. **`variant="settings"` (`SettingsView.tsx`)**:
   - Moved out of the cramped 4-column grid into a dedicated full-width row above a cleaner 3-column grid for Level / Quality / Performance Profile.
   - 3-column radio-card layout with `min-h-[48px]`, native endonyms, mono locale codes, and check indicator.

### Typography & Motion (`src/index.css`)
- Added `.font-arabic-label` for legible Arabic script rendering inside mixed-direction menus.
- Added `.anatomia-lang-popover` compositor-only animation (`150ms cubic-bezier(0.16, 1, 0.3, 1)`) with RTL-aware `transform-origin`.
- Disabled popover animation under `@media (prefers-reduced-motion: reduce)`.

---

## 3. Accessibility & Interaction Contract

- **Header Popover**: `role="listbox"`, `role="option"`, `aria-selected`, `aria-activedescendant`, `aria-expanded`, `aria-haspopup="listbox"`.
- **Settings Cards**: `role="radiogroup"`, `role="radio"`, `aria-checked`.
- **Keyboard Navigation**: `ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Space`, `Escape`, `Tab`.
- **Pointer & Focus**: Closes on outside `pointerdown` and returns focus cleanly to the trigger button on selection or `Escape`.

---

## 4. Zero-Flash Atomic Switching (`src/i18n/I18nProvider.tsx`)

- Added `isSwitchingLanguage` state and `switchSeqRef` race guard.
- `setLanguage(lang)` now preloads `loadLanguageCore(lang)` and `loadAnatomyBundle(lang)` before committing the new active locale, `document.documentElement.lang`, and `document.documentElement.dir`.
- Preserves lazy bundle loading, saved `localStorage` preference, and LTR 3D viewport isolation.

---

## 5. Verification Status

| Check | Result |
|---|---|
| `tsc --noEmit` (`lint_applet`) | Passed (0 errors) |
| `vite build` (`compile_applet`) | Passed (`51` chunks, entry `713.7 KB` raw, `hasWebGLRenderer: false`) |
| `<html lang="en" dir="ltr">` in `dist/index.html` | Verified |
| Live Chromium screenshot / hover / focus / RTL visual QA | `unavailable` (no Chromium binary in container) |
