# Backend Implementation Guide — Piyoway MVP

> Last Updated: February 24, 2026

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Tech Stack](#tech-stack)
3. [Module Structure](#module-structure)
4. [Database Schema](#database-schema)
5. [API Endpoints](#api-endpoints)
6. [Authentication Flow](#authentication-flow)
7. [Current Implementation Details](#current-implementation-details)
8. [Known Limitations](#known-limitations)
9. [Future Improvements](#future-improvements)

---

## Architecture Overview

The backend follows a **modular monolith** architecture using NestJS with clear separation of concerns:

```
apps/api/
├── src/
│   ├── main.ts                 # Application entry point
│   ├── app.module.ts           # Root module
│   ├── common/                 # Shared utilities
│   │   ├── decorators/         # Custom decorators (@CurrentUser)
│   │   ├── filters/            # Exception filters (HttpExceptionFilter)
│   │   ├── guards/             # Auth guards (JwtAuthGuard, RolesGuard)
│   │   └── interceptors/       # Response interceptor (wraps all responses)
│   ├── modules/                # Feature modules
│   │   ├── admin/              # Admin dashboard endpoints
│   │   ├── auth/               # Authentication (register, login, refresh)
│   │   ├── content/            # POIs, Tips, Foods, Events
│   │   ├── health/             # Health check endpoint
│   │   ├── itinerary/          # Trip planning & management
│   │   ├── listings/           # Hotels, Guides, Rentals
│   │   ├── reviews/            # User reviews & reports
│   │   └── users/              # User profile management
│   └── prisma/                 # Database service
└── prisma/
    ├── schema.prisma           # Database schema
    ├── seed.ts                 # Seed data script
    └── migrations/             # Database migrations
```

---

## Tech Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Runtime | Node.js | 18+ |
| Framework | NestJS | 10.x |
| Language | TypeScript | 5.x |
| Database | PostgreSQL | 15+ |
| ORM | Prisma | 5.17.0 |
| Auth | JWT (access + refresh tokens) | - |
| Validation | class-validator | - |
| API Docs | Swagger (OpenAPI) | - |

---

## Module Structure

### Auth Module (`/api/v1/auth`)
- **POST /register** - User registration with email/password
- **POST /login** - User login, returns access + refresh tokens
- **POST /refresh** - Refresh access token using refresh token

### Users Module (`/api/v1/users`)
- **GET /me** - Get current user profile
- **PATCH /profile** - Update user preferences

### Content Module (`/api/v1`)
- **GET /regions** - List all regions
- **GET /regions/:slug/pois** - Get POIs for a region
- **GET /pois/:id** - Get single POI details
- **GET /regions/:slug/tips** - Get travel tips
- **GET /regions/:slug/foods** - Get local foods
- **GET /regions/:slug/events** - Get events

### Itinerary Module (`/api/v1/itineraries`)
- **POST /** - Create new itinerary
- **GET /** - Get all user itineraries
- **POST /:id/items** - Add item to itinerary
- **DELETE /:id** - Delete itinerary
- **DELETE /all** - Delete all user itineraries

### Listings Module (`/api/v1`)
- **GET /regions/:slug/listings** - Get listings (hotels, guides, rentals)
- **GET /listings/:id** - Get single listing

### Reviews Module (`/api/v1`)
- **POST /reviews** - Create review
- **GET /reviews** - Get reviews for target
- **POST /reviews/:id/report** - Report a review

### Admin Module (`/api/v1/admin`)
- **GET /ping** - Admin health check
- **GET /review-reports** - Get all review reports
- **PATCH /reviews/:id/status** - Update review status

---

## Database Schema

### Core Entities

#### User & Profile
```prisma
model User {
  id            String         @id @default(cuid())
  email         String         @unique
  passwordHash  String
  role          UserRole       @default(TOURIST)  // TOURIST, ADMIN, MODERATOR
  profile       Profile?
  reviews       Review[]
  itineraries   Itinerary[]
  refreshTokens RefreshToken[]
}

model Profile {
  userId      String      @unique
  fullName    String?
  country     String?
  travelStyle TravelStyle @default(SOLO)   // SOLO, COUPLE, GROUP
  budgetRange BudgetRange @default(MEDIUM) // LOW, MEDIUM, HIGH
  interests   String[]    @default([])
  constraints String[]    @default([])
}
```

#### Itinerary System
```prisma
model Itinerary {
  id                  String          @id @default(cuid())
  userId              String
  regionId            String?         // Optional - trips work without region
  title               String
  startDate           DateTime?
  daysCount           Int
  preferencesSnapshot Json?           // Snapshot of user preferences at creation
  items               ItineraryItem[]
}

model ItineraryItem {
  id               String    @id @default(cuid())
  itineraryId      String
  dayNumber        Int
  timeBlock        TimeBlock  // MORNING, AFTERNOON, EVENING
  poiId            String?    // Nullable - for DB POIs only
  notes            String?
  // Snapshot fields (for frontend mock POIs)
  snapshotTitle    String?
  snapshotImageUrl String?
  snapshotLocation String?
  snapshotCategory String?
}
```

#### Content Entities
```prisma
model POI {
  id          String        @id @default(cuid())
  regionId    String
  categoryId  String
  title       String
  description String
  lat         Float?
  lng         Float?
  priceLevel  PriceLevel    // FREE, LOW, MEDIUM, HIGH
  status      PublishStatus // DRAFT, PUBLISHED
  images      String[]
}

model Listing {
  id           String      @id @default(cuid())
  regionId     String
  type         ListingType // HOTEL, GUIDE, RENTAL
  name         String
  description  String
  pricingRange String?
}
```

---

## API Endpoints

### Response Format

All API responses follow this format:

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": { ... }
  }
}
```

### Authentication

- **Access Token**: 15 minutes expiry
- **Refresh Token**: 7 days expiry, stored hashed in DB
- JWT contains: `sub` (userId), `email`, `role`

---

## Current Implementation Details

### Itinerary/Trip Cart System

The current implementation uses a **hybrid approach**:

1. **Frontend Mock POIs**: POI data is stored in `apps/web/src/data/attractions.ts` as static mock data. These POIs don't exist in the database.

2. **Backend Itineraries**: Trips are stored in the database for persistence across devices.

3. **Snapshot Storage**: When adding a mock POI to a trip, we store snapshot data (title, image, location, category) instead of a foreign key reference.

```typescript
// Current Implementation in itinerary.service.ts
async addItem(userId: string, itineraryId: string, dto: CreateItineraryItemDto) {
  return this.prisma.itineraryItem.create({
    data: {
      itineraryId: itinerary.id,
      dayNumber: dto.dayNumber,
      timeBlock: dto.timeBlock,
      // poiId intentionally omitted - FK would fail for mock frontend POIs
      notes: dto.notes,
      snapshotTitle: dto.snapshotTitle,
      snapshotImageUrl: dto.snapshotImageUrl,
      snapshotLocation: dto.snapshotLocation,
      snapshotCategory: dto.snapshotCategory,
    }
  });
}
```

### Global Response Interceptor

All responses are wrapped by `ResponseInterceptor`:

```typescript
// response.interceptor.ts
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => ({ success: true, data }))
    );
  }
}
```

**Important**: Controllers should NOT wrap responses manually - the interceptor handles it.

---

## Known Limitations

### 1. POI Data Not in Database
- Frontend uses mock data from `exploreData.ts`
- Backend POI table exists but is mostly empty (only seed data)
- No admin UI to manage POIs in database

### 2. No Real-time Sync
- Trip cart uses Zustand with localStorage
- If user clears localStorage, trips still exist in DB but local state is lost
- Validation on mount clears stale activeTripId

### 3. Region Dependency
- regionId is optional in itineraries
- But some queries still expect region to exist

### 4. No Pagination
- `findAllUserItineraries` returns all trips without pagination
- Could be a problem with many trips

### 5. No Item Reordering
- Items have `dayNumber` and `timeBlock` but no `sortOrder`
- Can't reorder items within same time block

### 6. Image URLs
- Snapshot images are stored as full URLs
- If frontend images move, links break

---

## Future Improvements

### Priority 1: Critical

| Improvement | Description | Impact |
|-------------|-------------|--------|
| **Migrate POIs to Database** | Move all frontend mock POI data to database | Enables admin management, proper FK relationships |
| **Admin POI CRUD** | Create admin endpoints and UI for POI management | Content management capability |
| **Proper poiId Usage** | Once POIs are in DB, use actual FK instead of snapshots | Data integrity, updates reflect in trips |

### Priority 2: High

| Improvement | Description | Impact |
|-------------|-------------|--------|
| **Pagination** | Add cursor-based pagination to list endpoints | Performance with large datasets |
| **Item Reordering** | Add `sortOrder` field to ItineraryItem | Better UX for trip organization |
| **Itinerary Sharing** | Allow users to share itineraries via link | Social features |
| **Itinerary Templates** | Pre-built itineraries users can copy | Faster trip planning |

### Priority 3: Medium

| Improvement | Description | Impact |
|-------------|-------------|--------|
| **Real-time Sync** | WebSocket for live trip updates | Multi-device sync |
| **Offline Support** | Service worker caching for PWA | Works without internet |
| **Trip Export** | Export itinerary as PDF/calendar | User convenience |
| **Collaborative Trips** | Multiple users edit same trip | Group travel |

### Priority 4: Post-MVP

| Improvement | Description | Impact |
|-------------|-------------|--------|
| **Multi-region Support** | Expand beyond Galle | Scale to all of Sri Lanka |
| **Booking Integration** | Connect to hotel/transport APIs | Revenue opportunity |
| **AI Recommendations** | ML-based POI suggestions | Personalized experience |
| **Mobile App** | React Native app | Better mobile UX |

---

## Commands Reference

### API Development

```bash
cd apps/api

# Development
npm run start:dev       # Start with hot reload
npm run build          # Build for production
npm run start          # Start production build

# Database
npx prisma migrate dev      # Run migrations
npx prisma db push          # Push schema changes (dev only)
npx prisma db seed          # Seed initial data
npx prisma studio           # Open database GUI

# Testing
npm run test           # Run unit tests
npm run lint           # Run linter
```

### Environment Variables

```env
# .env
DATABASE_URL="postgresql://user:password@localhost:5432/piyoway"
JWT_SECRET="your-jwt-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
```

---

## Architecture Decisions

### Why Snapshot Fields Instead of FK?

**Decision**: Store POI snapshot data instead of relying on `poiId` foreign key.

**Reason**: Frontend currently uses mock POI data that doesn't exist in the database. Attempting to store `poiId` would fail FK constraint validation.

**Trade-offs**:
- ✅ Works with current mock data
- ✅ Trip items survive even if POI is deleted
- ❌ Updates to POI don't reflect in existing trips
- ❌ Duplicate data storage

**Future**: Once POIs are migrated to database, we can:
1. Use actual `poiId` FK
2. Keep snapshot as fallback for deleted POIs
3. Add "sync from POI" functionality

### Why Optional regionId?

**Decision**: Made `regionId` optional in Itinerary model.

**Reason**: Trips should work even without selecting a specific region. Users might want to create trips spanning multiple regions.

**Future**: Could add `regionIds` array for multi-region trips.
