# Development Plan - 6 Devs Phase 2

Date: 2026-04-03
Project: Piyoway Tourist Guide Assistant
Scope: post-MVP improvements and new feature implementation plan
Goal: deliver the requested improvements with balanced workload across 6 developers while minimizing merge conflicts

## 1. Purpose

This plan converts the requested changes into a structured delivery roadmap.

It focuses on:
- tablet-optimized UI
- complete dark/light theme behavior based on device preference
- performance improvements for hosted production
- admin Explore and Discover form improvements
- Essentials page accuracy improvements for currency and payment information
- better nearby-place search and map-assisted place selection
- Guides page expansion into a broader services marketplace
- service provider registration, approval, login, and profile maintenance
- PayHere payment support for approved guides and service providers
- contact form and review support
- trip planner rental options
- tourist profile editing with image upload

This document is written to help 6 developers work in parallel with low conflict.

## 2. Requested Improvements Summary

### A. Responsive and theme improvements
- Add a tablet-optimized layout, not only mobile and desktop.
- Make dark/light theme consistent across all pages and components.
- Make theme follow the device preference by default.
- Fix dark mode styling issues in:
  - chat interface
  - Explore admin edit form
  - Discover admin edit form
  - shared UI controls

### B. Performance and UX
- Improve production loading speed.
- Reduce slow image loading and heavy animation impact.
- Improve Explore page UX and interaction quality.

### C. Explore admin improvements
- Improve the Explore admin form Nearby tab.
- Let admin search nearby places from the map instead of manually entering coordinates.
- Support nearby categories such as:
  - stays
  - dining
  - nearby services
  - shopping
- Fix current OpenStreetMap and Overpass integration instability and bad request issues.
- Evaluate whether Google Maps Places API should replace or complement the current nearby suggestion flow.

### D. Discover admin and UI consistency
- Fix the bug where Discover page edit button visibility behaves incorrectly on hover.
- Make Discover admin form UI consistent with Explore admin form UI.

### E. Guides page expansion
- Replace the narrow "Guides" concept with a broader service-provider directory.
- Include people and companies that provide tourism-related services.
- Rename the page to match the broader content.
- Categorize service providers properly.
- Add registration flow for each service provider type.
- After admin approval, providers must be able to log in and maintain their profile.

### F. Payment and pricing
- Add PayHere payment flow for guides and service providers.
- Registration remains free.
- Admin must be able to manage provider pricing from the dashboard.
- Prices may differ by provider.

### G. Contact and reviews
- Add a Contact Us form.
- Add review capability for all tourist guides and service providers.

### H. Essentials page data accuracy
- Replace Gemini-generated approximate currency value guidance with real exchange-rate data from a proper currency API.
- Keep general payment advice in managed content, but fetch the current exchange value from a reliable external API.
- Show last updated time for the exchange rate.
- Cache the value server-side to avoid excessive external API calls.

### I. Trip planner enhancement
- Add rental options to the trip planner, such as:
  - scooter
  - vehicle
  - other rental types

### J. Authentication and account improvements
- Allow tourists to maintain profile details and update profile photo.

## 3. Product Decisions To Confirm Early

These decisions should be locked in during Sprint 1 before implementation spreads.

### 3.1 Recommended page rename
Current page name:
- Guides

Recommended new page name:
- Local Services

Reason:
- covers guides, private drivers, rentals, photographers, tour companies, experience providers, and other tourism-related businesses
- easier to scale than a guide-only page

### 3.2 Recommended provider categories
- Tour Guides
- Drivers and Transport
- Vehicle Rentals
- Experience Hosts
- Photographers and Media
- Wellness and Spa
- Travel Support Services
- Tour Companies and Agencies

### 3.3 Recommended provider profile fields

Core fields for all provider types:
- provider type
- individual or company
- display name
- legal name
- profile image or logo
- gallery images
- description
- phone
- WhatsApp
- email
- website
- district and region
- service coverage area
- languages
- opening hours or availability notes
- pricing model
- starting price
- admin-adjusted listing price
- verification status
- approval status
- review score

Additional optional fields by provider type:
- guide license and certifications
- rental fleet details
- transport vehicle types
- service packages
- cancellation policy
- payment status
- emergency contact

### 3.4 Recommended payment behavior
- Registration is free.
- PayHere is used only for approved providers when they pay listing, subscription, boost, or service fees.
- Admin can define price per provider or provider tier.

### 3.5 Recommended map and nearby-place strategy
- Keep OpenStreetMap plus Overpass as fallback and secondary source.
- Use Google Maps Places API as the primary nearby suggestion/search source because the team already has Google Maps API access.
- Benefits:
  - stronger place search quality
  - autocomplete and better place metadata
  - easier map-based place picking for admin users
- Keep Overpass for limited fallback or enrichment only, not as the primary admin experience.
- If cost control is needed, place search must be:
  - debounced
  - cached server-side where reasonable
  - restricted to required categories and geography

## 4. Scope Breakdown By Workstream

### Workstream 1: Responsive system and theming
- tablet layout framework
- theme tokens audit
- dark mode fixes
- system theme default behavior
- UI consistency pass

### Workstream 2: Performance and UX
- image optimization
- code splitting and bundle review
- animation performance review
- loading state improvements
- Explore page UX polish

### Workstream 3: Explore and Discover admin tools
- Nearby tab redesign
- map-assisted place search and selection
- replace unstable nearby suggestion flow
- Discover edit-button bug fix
- shared form patterns for Explore and Discover

### Workstream 4: Local Services platform
- page rename and information architecture
- provider directory and categories
- provider registration and approval
- provider login and self-service profile maintenance
- pricing controls and PayHere integration
- guide and provider reviews

### Workstream 5: User account and communications
- Essentials page live currency integration
- profile edit flow
- profile image upload
- Contact Us form

### Workstream 6: Trip planner and supporting feature expansion
- rental options in trip planner
- provider integration points into trip planner
- review model expansion if needed
- QA support for end-to-end user journeys

## 5. Balanced Ownership Plan For 6 Developers

Each developer owns a primary slice with distinct files and modules.
Shared files must have one owner at a time.

### Developer 1 - Responsive Layout and Theme System
Primary goal:
- make tablet support and system-based theming stable across the app

Ownership:
- `apps/web/src/app/layout.tsx`
- `apps/web/src/app/globals.css`
- `apps/web/src/styles/*`
- `apps/web/src/components/ThemeProvider.tsx`
- `apps/web/src/components/ThemeToggle.tsx`
- shared theme utilities and design tokens

Tasks:
- implement tablet-specific layout behavior for key pages
- default theme from device preference
- add consistent light and dark theme tokens
- fix dark mode issues across shared controls
- audit chat UI, admin modal forms, and common cards for theme correctness
- define theme QA checklist for all pages

Do not edit:
- feature-specific page business logic unless needed for theme wrappers only

### Developer 2 - Performance and Explore UX
Primary goal:
- reduce slow loading and improve user experience on hosted version

Ownership:
- `apps/web/src/app/explore/*`
- `apps/web/src/components/explore/*`
- `apps/web/src/components/home/*` where performance improvements are needed
- image-loading strategy and skeleton/loading states

Tasks:
- profile and reduce heavy image and animation cost
- improve image loading strategy and placeholders
- reduce unnecessary client-side work
- improve Explore page usability and loading experience
- optimize map and card rendering where possible
- review lazy loading, suspense boundaries, and component split points

Do not edit:
- admin form internals owned by Developer 3

### Developer 3 - Explore and Discover Admin Forms
Primary goal:
- rebuild admin editing flows for reliability and consistency

Ownership:
- `apps/web/src/components/admin/AdminPoi*`
- `apps/web/src/components/admin/AdminDiscover*`
- `apps/web/src/components/admin/LocationPicker.tsx`
- related frontend admin services
- API endpoints and DTOs for nearby-place support

Tasks:
- redesign Explore Nearby tab for map-assisted place picking
- let admin search nearby stays, dining, services, and shopping using map/search
- fix Discover edit-button visibility bug
- unify Explore and Discover admin form UI patterns
- improve validation, error states, and save flow
- coordinate with Developer 6 for API contract for nearby search

Do not edit:
- global theme primitives owned by Developer 1
- provider platform features owned by Developer 4

### Developer 4 - Local Services Platform and PayHere
Primary goal:
- expand Guides into a broader Local Services platform with provider lifecycle

Ownership:
- `apps/web/src/app/guides/*` or renamed page area
- `apps/web/src/components` related to services directory
- `apps/api/src/modules/guides/*`
- new provider-related backend module(s)
- PayHere integration layer
- admin pricing and provider approval flows

Tasks:
- rename Guides page to Local Services
- define provider categories and detail cards
- implement provider registration flow
- implement admin approval workflow
- implement provider login and self-service dashboard/profile maintenance
- implement PayHere payment support for approved providers
- allow admin to set provider-specific pricing
- expand reviews to guide and provider entities

Do not edit:
- tourist profile flow owned by Developer 5

### Developer 5 - Auth, Profile, and Contact
Primary goal:
- improve account lifecycle and communication flows

Ownership:
- `apps/web/src/app/login/*`
- `apps/web/src/app/register/*`
- `apps/web/src/app/profile/*`
- `apps/web/src/context/AuthContext.tsx`
- `apps/api/src/modules/auth/*`
- `apps/api/src/modules/users/*`
- new contact form module if created

Tasks:
- replace AI-approximate currency display in Essentials with live exchange-rate API integration
- keep payment guidance text in admin-managed or seeded factual content, separate from exchange-rate fetch logic
- expose exchange-rate freshness metadata to frontend
- create tourist profile maintenance flow
- allow profile photo upload and profile detail edits
- add Contact Us form and backend handling
- ensure auth and profile UX is clear and mobile/tablet friendly

Do not edit:
- provider-specific profile logic owned by Developer 4, except shared auth foundations

### Developer 6 - Maps, Nearby Search Backend, and Trip Planner Rentals
Primary goal:
- stabilize nearby-search backend and add rental support into planning

Ownership:
- `apps/web/src/components/map/*`
- `apps/web/src/lib/google-maps.ts`
- `apps/web/src/services/overpass.service.ts`
- `apps/web/src/services/trip.service.ts`
- `apps/web/src/components/planner/*`
- `apps/api/src/modules/content/*`
- `apps/api/src/modules/listings/*`
- new map-search backend or service layer if needed

Tasks:
- fix bad request issues in Overpass integration
- implement Google Maps Places API backed nearby-place search
- build backend adapter or abstraction for nearby suggestion providers
- support place search by category and coordinates
- return normalized nearby place results for admin forms
- add rental options to trip planner
- connect rentals into itinerary or planner service model where needed
- support nearby search caching and fallback logic

Do not edit:
- admin UI shell owned by Developer 3 except API interfaces

## 6. Workload Balance Summary

The workload is balanced by giving each developer one major feature family plus one cross-cutting responsibility.

- Developer 1: responsive system + theme audit
- Developer 2: performance + Explore UX
- Developer 3: admin forms + discover/explore consistency
- Developer 4: Local Services platform + PayHere
- Developer 5: auth/profile + contact
- Developer 6: maps backend + nearby search + planner rentals

This split keeps frontend-heavy work balanced while distributing backend work across Developers 3, 4, 5, and 6.

## 7. Merge Conflict Prevention Plan

### 7.1 File ownership rules
- Only one developer owns a shared file or folder at a time.
- Shared files must be edited through agreed ownership windows.
- No parallel edits in these files without coordination:
  - `apps/api/prisma/schema.prisma`
  - `apps/api/prisma/seed.ts`
  - `docs/API.md`
  - `apps/web/src/app/layout.tsx`
  - `apps/web/src/app/globals.css`
  - shared admin service files

### 7.2 Shared file owners
- Theme and layout shared files: Developer 1
- Prisma schema and migrations coordinator: Developer 4 during provider/payment sprint, then Developer 5 during auth/profile sprint
- `docs/API.md`: one rotating owner per sprint, default Developer 6 for sprint integration
- admin shared UI primitives: Developer 3

### 7.3 Branch strategy
- Each developer works in a dedicated feature branch.
- Merge order must follow dependency order:
  1. design tokens and theme base
  2. backend contracts
  3. frontend integration
  4. QA fixes

### 7.4 Pull request boundaries
- One PR per workstream sub-feature.
- Avoid giant PRs that mix unrelated frontend and backend work.
- Every PR must list touched file ownership areas.

### 7.5 Integration checkpoints
- Daily sync on:
  - shared API contracts
  - schema changes
  - page rename impacts
  - theme token changes

## 8. Sprint Plan

## Sprint 1 - Foundations and contract locking

Goals:
- lock IA and API direction
- reduce shared-file risk later

Deliverables:
- choose final page rename
- choose provider category model
- choose Google Maps primary strategy for nearby search
- define PayHere payment model
- define tablet breakpoints and UI guidelines
- define shared admin form design rules

Owners:
- Developer 1: tablet/theme standards
- Developer 3 and Developer 6: admin form and nearby search contract
- Developer 4: provider domain model and payment rules
- Developer 5: profile and contact flow
- Developer 2: performance audit baseline

## Sprint 2 - Platform groundwork

Goals:
- complete backend and data-layer work before major UI merging

Deliverables:
- nearby search provider abstraction
- provider/service models and approval states
- PayHere backend integration skeleton
- profile update backend
- rental planner data model updates

## Sprint 3 - Frontend implementation

Goals:
- build the major UI flows on top of stable contracts

Deliverables:
- tablet layout support
- theme fixes
- Explore performance improvements
- admin Explore and Discover form redesign
- Local Services page and provider registration flow
- tourist profile page
- Contact Us page
- trip planner rental support

## Sprint 4 - Integration and QA

Goals:
- stabilize all user journeys and remove visual regressions

Deliverables:
- dark/light theme regression pass
- mobile/tablet/desktop QA pass
- admin form reliability pass
- performance validation on hosted-like environment
- payment and auth flow end-to-end validation
- docs updates

## 9. Technical Notes By Feature

### 9.1 Tablet optimization
- Create tablet-specific spacing, grid, sidebar, modal, and navigation behavior.
- Priority pages:
  - Explore
  - Discover
  - Trip Planner
  - Local Services
  - Admin edit modals/forms

### 9.2 Theme behavior
- Default should use device preference.
- User override can still be stored after first manual toggle.
- All theme colors should come from shared tokens.
- Chat and admin forms must be explicitly tested in both themes.

### 9.3 Performance
- audit large images and use proper Next image strategy where possible
- reduce excessive motion and initial load work
- lazy-load heavy map and chat pieces when not immediately required
- review hydration-heavy client components

### 9.4 Nearby search
- Primary source: Google Maps Places API
- Secondary fallback: OpenStreetMap and Overpass
- Need normalized result model:
  - place name
  - place id
  - category
  - latitude
  - longitude
  - address
  - rating if available
  - source

### 9.5 Discover edit-button bug
- likely caused by hover-state layering, z-index, or pointer-events logic
- fix must be done with stable visible action pattern
- avoid edit controls that appear only on fragile hover states

### 9.6 Local Services platform
- should support both individuals and companies
- provider detail page should clearly distinguish provider type
- must support approval state, profile maintenance, and reviews

### 9.7 Reviews
- extend review target support beyond POIs and listings if needed
- recommended targets:
  - guide
  - provider
  - rental provider

### 9.8 Contact Us
- should support category, name, email, phone, message
- optional admin inbox or email-forward workflow can be added later

### 9.9 Essentials page currency and payments data
- remove Gemini from live currency conversion display
- use a currency API only for exchange-rate numbers
- keep non-numeric payment guidance as factual seeded/admin-managed content
- recommended provider: Frankfurter API
- reason:
  - free for commercial use
  - no API key required
  - daily updated official/reference-style rates
  - simple integration and easy server-side caching
- implementation recommendation:
  - backend endpoint such as `GET /api/v1/essentials/exchange-rate?base=USD&quote=LKR`
  - cache for 6 to 24 hours
  - frontend label must show `Last updated` date and avoid pretending rates are real-time if they are daily
- fallback options:
  - ExchangeRate-API open endpoint if attribution is acceptable
  - self-host Frankfurter later if reliability control is needed

### 9.10 Tourist profile maintenance
- profile photo upload
- basic identity information
- travel preferences
- account and verification state

## 10. Suggested Deliverables Per Developer

### Developer 1
- theme token document
- tablet layout implementation
- theme regression checklist

### Developer 2
- performance audit report
- optimized Explore page
- image/loading improvements

### Developer 3
- redesigned Explore admin Nearby tab
- Discover edit-button fix
- consistent admin form system

### Developer 4
- Local Services page
- provider onboarding and admin approval
- PayHere billing and provider pricing controls

### Developer 5
- Essentials page live currency integration
- tourist profile maintenance
- Contact Us flow

### Developer 6
- stable nearby search backend
- Google Maps integration for nearby suggestions
- trip planner rental support

## 11. Risks and Mitigation

### Risk 1: schema collisions
Mitigation:
- schema changes only in agreed windows
- merge schema PRs first before dependent frontend PRs

### Risk 2: theme regressions
Mitigation:
- Developer 1 owns tokens and final visual approval
- page-level QA screenshots in both themes

### Risk 3: map API cost or quota issues
Mitigation:
- restrict fields and categories
- debounce requests
- cache place search responses where appropriate
- keep OSM fallback for limited scenarios

### Risk 4: payment complexity
Mitigation:
- phase payment as provider fee management only
- avoid mixing payment into free registration flow

### Risk 5: provider model creep
Mitigation:
- launch with limited provider categories first
- keep category-specific fields optional in phase 1

### Risk 6: inaccurate currency guidance
Mitigation:
- separate live exchange-rate values from AI-generated text
- fetch exchange rates from a dedicated currency API
- show last-updated timestamp
- cache and monitor failures gracefully

## 12. Definition of Done

Each feature is done only when:
- implementation matches the approved scope
- tablet, desktop, light, and dark modes are tested
- backend and frontend integrate successfully
- migrations and seed updates are added if schema changes
- relevant docs are updated
- lint, tests, and builds pass
- no unresolved merge ownership conflict remains

## 13. Recommended Build Order

1. Finalize IA, naming, API choices, and provider model.
2. Implement theme and responsive base.
3. Stabilize nearby search backend and contracts.
4. Build admin Nearby tab and Discover form fixes.
5. Build Local Services platform and provider lifecycle.
6. Add tourist profile maintenance.
7. Add planner rentals and Contact Us.
8. Run full performance and QA pass.

## 14. Final Recommendation

The safest delivery approach is:
- use Google Maps Places API as the main nearby search source
- rename Guides to Local Services
- treat providers as a broader marketplace feature, not just a guide listing
- implement tablet support and theme cleanup first because they affect many pages
- keep schema owners and shared file owners explicit during the whole effort

This order gives the team the best chance to move fast without repeated merge conflicts.
