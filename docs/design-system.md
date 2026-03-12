# Beehouse Design System

## Intent

Beehouse uses a restrained interface system:

- neutral backgrounds and white panels by default
- black for hierarchy, typography, and primary actions
- yellow as a controlled accent for emphasis, state, and brand recognition
- short copy and open spacing

The goal is calm clarity, not visual spectacle.

## Core Principles

- Default to quiet surfaces. A page should read as mostly neutral.
- Use yellow sparingly. Good uses: selected states, badges, focus, compact highlights.
- Keep copy short. Most screen-level descriptions should be one sentence.
- Prefer one strong action per region.
- Avoid stacking multiple emphasized panels next to each other.

## Tokens

Theme tokens live in [globals.css](/Users/leonardadjei/Desktop/beehouse/apps/web/src/app/globals.css).

Primary semantic tokens:

- `--brand-black`
- `--brand-yellow`
- `--background`
- `--panel`
- `--panel-subtle`
- `--panel-accent`
- `--border`
- `--ring`
- `--shadow-sm`
- `--shadow-md`

Use semantic surface tokens instead of inventing page-level colors.

## Component Rules

Use these primitives as the default building blocks:

- [PageShell](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/system/page-shell.tsx)
- [SectionHeading](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/system/section-heading.tsx)
- [Surface](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/system/surface.tsx)
- [StatCard](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/system/stat-card.tsx)
- [FormSection](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/system/form-section.tsx)
- [EmptyState](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/system/empty-state.tsx)

Shared UI primitives remain the base layer:

- [Button](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/ui/button.tsx)
- [Badge](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/ui/badge.tsx)
- [Card](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/ui/card.tsx)
- [Input](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/ui/input.tsx)
- [Alert](/Users/leonardadjei/Desktop/beehouse/apps/web/src/components/ui/alert.tsx)

## Page Pattern

Default product page structure:

1. `PageShell`
2. `SectionHeading`
3. Optional stats or filters row
4. One primary `Surface`
5. One secondary support region if needed

This keeps pages sparse and predictable.

## Copy Rules

- Headlines: 2 to 5 words when possible
- Section descriptions: one sentence
- Empty states: one sentence plus one action
- Button labels: one action verb and one noun at most

## Reference

The live styleguide is available at:

- [design-system page](/Users/leonardadjei/Desktop/beehouse/apps/web/src/app/design-system/page.tsx)
