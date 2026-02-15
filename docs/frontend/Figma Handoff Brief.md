# Figma Handoff Brief (UI Redesign)

This brief defines what should be redesigned in Figma before coding the next frontend iteration.

## 1. Objective
Redesign current MVP UI into a consistent, production-quality travel product interface while preserving current routes and API contracts.

## 2. Existing Route Inventory to Design
- `/`
- `/login`
- `/register`
- `/pois`
- `/pois/[id]`
- `/listings`
- `/listings/[id]`
- `/itinerary`
- `/admin`

## 3. Visual System Constraints (Must Follow)
- Theme tokens must come from:
  - `apps/web/src/styles/daisyui-themes.css`
- Do not use emoji in UI.
- Use icon packs only:
  - Google Material Symbols
  - Material Icons
- Respect light/dark theme parity.

## 4. Required Figma Deliverables
- Desktop and mobile frames for all routes above.
- Component library page containing:
  - Header/nav
  - Cards
  - Form controls
  - Ratings UI
  - Empty states
  - Alerts
  - Admin table and moderation controls
- Design tokens page:
  - Color tokens mapped to DaisyUI semantic tokens
  - Spacing scale
  - Radius scale
  - Typography scale
- Interaction flows:
  - Login -> role-based landing
  - Browse POIs -> POI detail -> review submit
  - Listings browse -> listing detail
  - Admin review moderation flow

## 5. Priority Redesign Targets
- `/itinerary` (currently only skeleton)
- `/admin` (currently only skeleton)
- `/pois/[id]` (needs richer hierarchy for warnings, equipment, and reviews)

## 6. Engineering Handoff Format
When design is ready, provide:
- Figma link
- Component naming map that matches code component names
- Per-page spec notes (spacing, states, responsive behavior)
- Asset/icon export rules

## 7. Acceptance Criteria Before Implementation
- Mobile-first behavior defined for every page
- Empty/loading/error states are explicitly designed
- Contrast and accessibility reviewed
- One canonical layout system used across pages
