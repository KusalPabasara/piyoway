# Design System Basics (Day 1)

## Typography
- Headings: bold, high contrast, tight tracking.
- Body text: readable size with high line-height for travel context.
- Scale:
  - `text-4xl` page titles
  - `text-2xl` section titles
  - `text-base` body
  - `text-sm` helper text

## Spacing
- Page container: `max-w-5xl` + `px-6`
- Section spacing: `py-10` / `py-12`
- Component gaps:
  - vertical groups: `gap-4`
  - inline actions: `gap-3`

## Tokens and Theme
- Source of truth: `apps/web/src/styles/daisyui-themes.css`
- Primary actions use `btn-primary`.
- Secondary actions use `btn-secondary`.
- Error/warning/info use semantic tokens only.

## Base Components List
- `PageHeader`
- `Button` (DaisyUI variants)
- `Card` (content preview blocks)
- `Badge` (category/tag/status)
- `Input` and `Select` (forms)
- `Alert` (scam/safety/info)
- `Table` (admin lists)
- `Modal` (confirm moderation actions)

## Iconography Rules
- Allowed icon packs:
  - Google Material Symbols
  - Material Icons
- Emoji is not allowed in production UI.

## Accessibility Baseline
- Maintain AA contrast for text.
- Keyboard focus visible for buttons/links/inputs.
- Use semantic heading order.
