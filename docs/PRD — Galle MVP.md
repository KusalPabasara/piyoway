# Product Requirements Document (PRD) — Tourist Guide Assistant (Galle MVP)

## 1. Product Summary
Tourist Guide Assistant is a web and PWA product for tourists visiting Sri Lanka, starting with Galle as the MVP pilot region. It supports the tourist journey from pre-arrival to departure with curated content, itinerary recommendations, practical arrival guidance, and review/moderation workflows.

## 2. Problem Statement
Tourists often face fragmented, unreliable, or outdated travel guidance. They need one trusted, mobile-first system that provides practical, localized, and structured support without forcing them into booking/payment flows in MVP.

## 3. Goals and Non-Goals

## Goals (MVP)
- Deliver a stable Galle-only website + PWA.
- Provide account-based personalization (country, style, interests, constraints).
- Provide curated travel content (POIs, tips, foods, events).
- Generate explainable itineraries using rules/scoring grounded in DB facts.
- Allow itinerary save/revisit and review/report workflows.
- Provide admin CRUD and moderation for published data quality.

## Non-Goals (MVP)
- Booking/payment transactions.
- Real-time transport ticketing integrations.
- AI-generated factual claims not present in DB/admin content.
- Multi-region rollout beyond Galle.

## 4. Target Users
- Guest Tourist: browses published content and listings.
- Registered Tourist: personalization, itinerary generation, save, reviews.
- Admin: content CRUD + publish/unpublish.
- Moderator: review report handling.

## 5. User Value Propositions
- Practical pre-arrival guidance (visa checklist, arrival checklist, scam awareness).
- Personalized suggestions for solo/couple/group preferences.
- Trustworthy plans based on curated data, not hallucinated facts.
- Mobile-first, fast and simple interface for tourists in transit.

## 6. Scope and Functional Requirements Mapping
This PRD aligns to SRS FR-01 to FR-73:
- Authentication/Profile: FR-01..FR-04
- Visa/Pre-arrival: FR-10..FR-11
- Arrival/Safety: FR-20..FR-21
- Content Browsing: FR-30..FR-33
- Itinerary: FR-40..FR-43
- Listings: FR-50..FR-51
- Reviews/Reporting: FR-60..FR-63
- Admin CMS/Moderation: FR-70..FR-73

## 7. Success Metrics and KPIs

## Product KPIs
- KPI-01 Activation Rate: >= 40% of new users complete profile within 24 hours.
- KPI-02 Itinerary Completion Rate: >= 60% of registered users submit itinerary generation at least once.
- KPI-03 Itinerary Save Rate: >= 35% of generated itineraries are saved.
- KPI-04 Content Engagement: average >= 4 POI detail views per active user session.
- KPI-05 Review Participation: >= 10% of itinerary users leave at least one review.

## Quality KPIs
- KPI-06 API P95 (read endpoints): <= 500 ms at MVP expected load.
- KPI-07 Page Load (mobile 4G, cached routes): <= 3 seconds for 95th percentile.
- KPI-08 Error Rate: <= 1% 5xx responses on steady state.
- KPI-09 Uptime: >= 99.5% during pilot period.
- KPI-10 Defect Escape: <= 5 critical defects in UAT round.

## Content Trust KPIs
- KPI-11 Published Accuracy Review: 100% of seed POIs pass human content review before demo.
- KPI-12 Moderation SLA: reported review triage within 24 hours.

## 8. Constraints and Principles
- Grounded-content rule: factual output must be traceable to DB/admin entries.
- Explainability rule: itinerary output includes short rationale per recommendation.
- Security baseline: JWT + refresh, RBAC, DTO validation, hashed passwords.
- Architecture rule: modular monolith for speed now and scale later.

## 9. Milestones

## M0: Planning and Baseline Docs (Week 1)
- Finalize PRD, SRS, API, ERD, implementation blueprint.
- Freeze MVP acceptance matrix.

## M1: Platform Bootstrap (Week 1-2)
- Monorepo scaffold, CI baseline, DB migration + seed.
- Basic auth and region/POI read endpoints.

## M2: Feature Complete MVP (Week 3-4)
- Profile, content browsing, itinerary generation/save.
- Listings + reviews/report + admin CRUD/moderation.

## M3: Hardening and Demo (Week 5)
- Security/performance hardening, UAT, VPS deployment with HTTPS.

## 10. Release Acceptance Criteria
- All FR scope implemented and demo flows pass.
- Lint/build/test green in CI for web and api.
- Seeded Galle data available (5-10 POIs minimum).
- Admin can publish/unpublish and moderate reports.
- Deployed VPS environment passes smoke checks.

## 11. Risks and Mitigations
- Risk: low-quality content reduces trust.
  - Mitigation: structured content template and review gate.
- Risk: feature creep (booking/payment) delays MVP.
  - Mitigation: strict scope gate with backlog deferral.
- Risk: weak junior throughput on core modules.
  - Mitigation: seniors own architecture-critical modules, juniors assigned bounded tasks.

## 12. Team Allocation (8 members)
- Senior A: architecture, auth/security, Prisma governance.
- Senior B: itinerary engine, integration, CI/CD and deployment.
- Medium C: web/PWA UX and core tourist flows.
- Medium D: admin/moderation and QA automation.
- Junior E/F/G/H: content ops, QA, docs, support DevOps and seed validation.

## 13. Out-of-Scope Backlog (Post-MVP)
- Guide/rental booking workflows.
- Payment integration.
- Full-country regional expansion.
- Native app development and app-store release.
