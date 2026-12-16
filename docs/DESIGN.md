# FinLearn design system

Mode: Operate (tool). Reference: Bloomberg terminal density and amber-on-dark, with calmer spacing.

## Colour (tokens in src/theme.css)
- Dark (default): warm black `--bg #14110d`, surfaces `#1c1814` / `#251f18`, hairlines `#3a3328`, text `#ece5d6`, muted `#a3998b`.
- Light: paper `#f4f0e6`, surface `#fffdf7`, text `#1d1a15`.
- One accent, amber (`#f5a524` dark, `#c47a00` light; `--accent-text` for text on each). Used for the primary action, the current location and state only.
- Direction colours: `--up` green, `--down` red. Always paired with a number or label, never alone.
- Theme follows the system and can be toggled; chosen by use scene (morning phone, evening laptop), not category.

## Type
- IBM Plex Sans for reading and labels, IBM Plex Mono for numbers, table figures, panel headers and the brand. Self-hosted via @fontsource.
- Tabular figures everywhere. Fixed scale: 12 / 13 / 15 / 17 / 19 / 24px. No fluid type.

## Layout
- Desktop: 208px left rail + 44px status bar + content (max 1100px). Phone (≤820px): bottom tab bar of 5, status bar carries portfolio, settings and theme.
- Panels with mono uppercase headers; tables for data; no nested cards; no decorative shadows.

## Components
Button (default, primary, ghost, small, icon), chips (filters), panel, KPI, tables, notice, progress bar, flashcard. Targets ≥40px (44px on options). Focus ring 2px `--focus`.

## Motion
150ms colour/border transitions only. Reduced-motion disables all.
