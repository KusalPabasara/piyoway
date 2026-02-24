# Implementation Guide — Piyoway MVP

> Documentation for the current implementation state and future roadmap

## Contents

| Document | Description |
|----------|-------------|
| [Backend-Implementation.md](Backend-Implementation.md) | NestJS API architecture, database schema, endpoints, and backend improvements |
| [Frontend-Implementation.md](Frontend-Implementation.md) | Next.js app structure, state management, API integration, and frontend improvements |

---

## Quick Reference

### Current Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│  Next.js 14 + TypeScript + TailwindCSS + Zustand            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Mock POIs   │  │  Trip Store  │  │  Auth Context │       │
│  │  (static)    │  │  (Zustand)   │  │  (React)     │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                           │                                   │
│                           ▼                                   │
│              ┌────────────────────────┐                       │
│              │    trip.service.ts     │                       │
│              │  authenticatedFetch()  │                       │
│              └────────────────────────┘                       │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP (JWT Auth)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                        Backend                               │
│  NestJS + TypeScript + Prisma + PostgreSQL                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │    Auth      │  │  Itinerary   │  │   Content    │       │
│  │   Module     │  │   Module     │  │   Module     │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                           │                                   │
│                           ▼                                   │
│              ┌────────────────────────┐                       │
│              │     Prisma ORM         │                       │
│              └────────────────────────┘                       │
│                           │                                   │
│                           ▼                                   │
│              ┌────────────────────────┐                       │
│              │     PostgreSQL DB      │                       │
│              └────────────────────────┘                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Key Implementation Decisions

### 1. Mock POI Data (Frontend)
**Current**: POIs are stored as static data in `data/attractions.ts`  
**Reason**: Faster MVP development, no admin UI needed  
**Future**: Migrate to database with admin CRUD

### 2. Snapshot Storage for Itinerary Items
**Current**: Store snapshot fields (title, image, location, category) instead of FK  
**Reason**: Frontend POIs don't exist in database  
**Future**: Use actual FK once POIs are in database

### 3. Optional regionId in Itineraries
**Current**: Trips work without selecting a region  
**Reason**: Flexibility for cross-region trips  
**Future**: Support multi-region trips with array

### 4. Zustand with localStorage Persistence
**Current**: Trip state persisted locally  
**Reason**: Fast access, works offline  
**Future**: Add server sync for multi-device

---

## Development Servers

| Service | URL | Command |
|---------|-----|---------|
| Frontend | http://localhost:3000 | `cd apps/web && npm run dev` |
| Backend | http://localhost:4000 | `cd apps/api && npm run start:dev` |
| Database | localhost:5432 | PostgreSQL |

---

## Testing the Integration

### 1. Create Trip via API
```bash
# Login
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Use token to create trip
curl -X POST http://localhost:4000/api/v1/itineraries \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"My Trip","daysCount":3}'

# Add item
curl -X POST http://localhost:4000/api/v1/itineraries/<id>/items \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"dayNumber":1,"timeBlock":"MORNING","snapshotTitle":"Galle Fort","snapshotLocation":"Galle"}'
```

### 2. Test via Frontend
1. Go to http://localhost:3000/explore
2. Login if not authenticated
3. Click trip cart dropdown → Create new trip
4. Click "+" on any POI card
5. Verify item appears in trip

---

## Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| 500 on add item | poiId FK constraint | Fixed: removed poiId from insert |
| "Itinerary not found" | Stale localStorage | Clear localStorage, refresh |
| Double-wrapped response | Controller + Interceptor both wrapping | Fixed: controller returns raw data |
| EADDRINUSE:4000 | Multiple server instances | `lsof -ti:4000 | xargs kill -9` |

---

## Priority Roadmap

### Phase 1: Database Migration (Next Sprint)
- [ ] Create admin UI for POI management
- [ ] Migrate mock POIs to database
- [ ] Enable proper poiId FK usage
- [ ] Add pagination to list endpoints

### Phase 2: Enhanced UX (Q2 2026)
- [ ] Add trip item reordering (drag-and-drop)
- [ ] Implement optimistic updates
- [ ] Add offline support (PWA)
- [ ] Improve map with clustering

### Phase 3: Social Features (Q3 2026)
- [ ] Trip sharing via link
- [ ] Public itinerary templates
- [ ] User reviews/ratings for trips

### Phase 4: Scale (Q4 2026)
- [ ] Multi-region support (beyond Galle)
- [ ] Mobile app (React Native)
- [ ] Booking integrations
