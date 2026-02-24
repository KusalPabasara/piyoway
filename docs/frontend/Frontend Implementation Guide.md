# Frontend Implementation Guide

## Overview
This guide details the technical implementation of the `apps/web` frontend, focusing on the refined theme system (DaisyUI + Tailwind), component architecture, and feature modules.

## 1. Theme Configuration
The application uses **DaisyUI** for theming, with a custom theme named `sltour`.

### Source of Truth
- **Themes File**: `apps/web/src/styles/daisyui-themes.css`
- **Tailwind Config**: `apps/web/tailwind.config.ts`

### Color Palette (`sltour`)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `primary` | `#0e4d64` | Main brand color, headers, primary buttons |
| `secondary` | `#f4a261` | Accent color, highlights, secondary actions |
| `accent` | `#2a9d8f` | Nature/Success indicators |
| `neutral` | `#212529` | Dark text, footer backgrounds |
| `base-100` | `#f8f9fa` | Page background |

### Typography
- **Headings**: `Poppins` or `Montserrat` (Class: `font-display`)
- **Body**: `Inter` (Class: `font-sans`)
- **Decorative**: `Playball` (Class: `font-playball`)

## 2. Directory Structure
```
apps/web/src/
├── app/                 # Next.js App Router pages
│   ├── explore/         # Explore module (Map, Listings)
│   ├── planner/         # Trip Planner module
│   ├── profile/         # User Profile & Settings
│   └── itinerary/       # Saved Trips
├── components/          # React components
│   ├── common/          # Shared atomic components (Buttons, Cards)
│   ├── layout/          # Layout components (Header, Footer, Chatbot)
│   ├── explore/         # Explore-specific components (Map, PoiCards)
│   └── home/            # Home/Landing page specific components
├── context/             # React Context Providers
│   ├── AuthContext.tsx  # User authentication state
│   └── ChatContext.tsx  # AI Assistant state
├── data/                # Static/Mock data (POIs, Regions, Events)
├── styles/              # Global styles & theme definitions
└── lib/                 # Utilities and helpers
```

## 3. Core Feature Modules

### A. Authentication & User Profile
- **State**: Managed via `AuthContext`.
- **Pages**:
  - `/login`: Simulated login flow.
  - `/profile`: Edit user details, stored in `localStorage`.
  - `/itinerary`: View saved trips.

### B. "Ask AI" System
- **Context**: `ChatContext` allows any component to open the chatbot with a pre-filled prompt.
- **Integration**:
  - **PoiCard**: Hover overlay "Ask AI" button.
  - **Venue Details**: Ask specific questions about hotels/restaurants.
  - **Planner**: Get help refining itineraries.
- **Component**: `Chatbot` (in `Navigation.tsx`) handles the UI and mock responses.

### C. Explore Module
- **Page**: `/explore`
- **Features**:
  - **Interactive Map**: SVG-based map (`SriLankaMap.tsx`) allows selecting regions by clicking markers.
  - **Filters**: Horizontal scrollable chips for Region/Category.
  - **Detail View**: `/explore/[id]` shows comprehensive info including safety tips, scam alerts, and local venues.

### D. Trip Planner
- **Page**: `/planner`
- **Flow**: Interest selection -> Region selection -> Duration -> Result.
- **Results**: Generates a day-by-day itinerary with:
  - POI stops.
  - Nearby hotels & restaurants.
  - Option to Save (requires login) or Print.

## 4. Component Guidelines
- **Use Semantic Classes**: Prefer `btn btn-primary` over `bg-[#0e4d64]`.
- **Icons**: Use `lucide-react` for all icons.
- **Images**: Use the `ImageWithFallback` component or Next.js `Image` for optimized loading.
- **Client Components**: Add `'use client'` at the top of files using hooks or interactivity.

## 5. Adding New Features
1. **Plan**: Identify reusable components vs feature-specific ones.
2. **Style**: Use `tailwind.config.ts` tokens. Do not hardcode hex values.
3. **Verify**: Check responsiveness on mobile and desktop.
