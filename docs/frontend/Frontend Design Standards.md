# Frontend Design Standards (Source of Truth)

## 1. Theme Source of Truth
- Canonical theme file: `apps/web/src/styles/daisyui-themes.css`
- All frontend developers must use only the `sltour` and `sltour-dark` themes defined there.
- Do not redefine core brand/status colors in component files.

## 2. Icon Policy
- Use professional icon packs only.
- Approved default packs:
  - Google Material Symbols
  - Material Icons
  - Lucide React (Preferred for React projects)
- No emoji usage in UI labels, buttons, alerts, badges, or navigation.
- If a new icon pack is proposed, it must be added to this document first.

## 3. Consistency Rules
- Use semantic DaisyUI tokens (`primary`, `secondary`, `accent`, `info`, `success`, `warning`, `error`) instead of hardcoded random colors.
- Keep border radius and shape values from `daisyui-themes.css`.
- Keep light/dark parity for every new UI component.

## 4. Integration Checklist
- Import theme CSS in the global stylesheet once.
- Ensure DaisyUI plugin is enabled in Tailwind config.
- Validate contrast for text on `primary`, `warning`, and `error` surfaces before merge.
- Verify mobile responsive behavior before PR approval.

## 5. PR Review Gate (UI)
- Reject PR if:
  - Emoji is used in UI.
  - Unapproved icon pack is introduced.
  - Theme tokens are bypassed by hardcoded color values.
  - New component is not checked in both light and dark themes.
