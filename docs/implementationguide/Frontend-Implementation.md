# Frontend Implementation Guide — Piyoway MVP

> Last Updated: February 24, 2026

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Tech Stack](#tech-stack)
3. [Folder Structure](#folder-structure)
4. [State Management](#state-management)
5. [API Integration](#api-integration)
6. [Current Implementation Details](#current-implementation-details)
7. [Known Limitations](#known-limitations)
8. [AI Chat Integration](#ai-chat-integration)
9. [Future Improvements](#future-improvements)

---

## Architecture Overview

The frontend is a **Next.js 14** application using the App Router with:
- Server and Client components
- Zustand for client-side state
- TailwindCSS + DaisyUI for styling
- PWA support via manifest

```
apps/web/
├── public/
│   ├── manifest.webmanifest   # PWA manifest
│   └── images/                # Static images
├── src/
│   ├── app/                   # Next.js App Router pages
│   ├── components/            # React components
│   ├── context/               # React context (Auth)
│   ├── data/                  # Static mock data
│   ├── lib/                   # Utilities (API client)
│   ├── services/              # API service functions
│   ├── store/                 # Zustand stores
│   └── styles/                # Additional styles
└── tailwind.config.ts
```

---

## Tech Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Framework | Next.js (App Router) | 14.2.5 |
| Language | TypeScript | 5.x |
| Styling | TailwindCSS + DaisyUI | 3.x |
| State | Zustand (with persist) | 4.x |
| Icons | Lucide React | - |
| Maps | Leaflet | - |
| HTTP | Native Fetch API | - |

---

## Folder Structure

### `/app` - Pages (App Router)

```
app/
├── layout.tsx          # Root layout
├── page.tsx            # Home page
├── globals.css         # Global styles
├── admin/              # Admin dashboard
├── discover/           # Browse content
├── essentials/         # Trip essentials
├── explore/            # POI exploration with map
│   └── page.tsx        # Main explore page with trip cart
├── guides/             # Local guides
├── itinerary/          # Trip planner flow
│   ├── page.tsx        # Planner home
│   └── builder/        # Step-by-step builder
├── login/              # Auth pages
├── register/
├── profile/            # User profile
└── poi/                # POI detail pages
```

### `/components` - Reusable Components

```
components/
├── explore/
│   ├── PoiCard.tsx           # POI display card
│   ├── TripCartDropdown.tsx  # Trip selection dropdown
│   └── Map.tsx               # Leaflet map component
├── layout/
│   └── Navigation.tsx        # Header, Footer, Chatbot
├── planner/
│   ├── TripCart.tsx          # Full trip cart panel
│   └── tripCartTypes.ts      # TypeScript types
└── ui/
    └── PageHeader.tsx        # Page title component
```

### `/data` - Static Mock Data

```
data/
├── attractions.ts      # POIS array (mock POI data)
├── types.ts            # DiscoverItem interface
├── regions.ts          # REGIONS array
└── index.ts            # Re-exports
```

### `/store` - Zustand Stores

```
store/
└── tripCartStore.ts    # Trip cart state management
```

### `/services` - API Services

```
services/
└── trip.service.ts     # Itinerary API calls
```

---

## State Management

### Zustand Store: tripCartStore

The trip cart uses Zustand with localStorage persistence:

```typescript
interface TripState {
  trips: StoreTripData[];
  activeTripId: string | null;
  
  createTrip: (name, days, travelers, tripStyle?, overrideId?) => string;
  setActiveTrip: (id: string | null) => void;
  deleteTrip: (id: string) => void;
  setTrips: (trips: StoreTripData[]) => void;
  
  addItem: (item: TripCartItem, targetTripId?) => { success, error? };
  removeItem: (itemId: string, targetTripId?) => void;
  updateItem: (itemId: string, updates, targetTripId?) => void;
}

export const useTripCartStore = create<TripState>()(
  persist(
    (set, get) => ({ ... }),
    { name: 'trip-cart-storage' }
  )
);
```

### StoreTripData Interface

```typescript
interface StoreTripData {
  id: string;              // Backend-generated ID
  name: string;
  durationDays: number;
  travelers: number;
  maxItemsCapacity: number;
  currentStep: number;     // 1: Setup, 2: Add Places, 3: Organize, 4: Review
  tripStyle: string[];
  items: TripCartItem[];
}
```

### TripCartItem Interface

```typescript
interface TripCartItem {
  id: string;              // Local item ID (or backend item ID)
  poiId?: string;          // Original POI ID for duplicate detection
  type: CartItemType;      // destination, restaurant, experience, etc.
  title: string;
  location: string;
  image?: string;
  rating?: number;
  price?: string;
  category?: string;
  day?: number;
  time?: string;           // timeBlock from backend
}
```

---

## API Integration

### API Client (`/lib/api-client.ts`)

```typescript
export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
}

export async function authenticatedFetch(url: string, options: RequestInit = {}) {
  const token = getAccessToken();
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
    },
  });

  // Auto-refresh on 401
  if (response.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return authenticatedFetch(url, options);
    }
  }

  return response;
}
```

### Trip Service (`/services/trip.service.ts`)

```typescript
// Create itinerary
export async function createItinerary(payload: CreateItineraryPayload): Promise<{ id: string }> {
  const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  return result.data;
}

// Add item to itinerary
export async function addItineraryItem(itineraryId: string, payload: AddItineraryItemPayload) {
  const response = await authenticatedFetch(`${getApiBaseUrl()}/itineraries/${itineraryId}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  return result.data;
}
```

---

## Current Implementation Details

### Explore Page Flow

1. User browses POIs on `/explore`
2. Clicks "Add to Trip" on a POI card
3. If not authenticated → redirect to login
4. If no active trip → show "Select Trip" modal
5. If active trip exists → add item directly

### Adding POI to Trip

```typescript
// explore/page.tsx - handleAddToTrip
const handleAddToTrip = async (item: DiscoverItem) => {
  // 1. Auth check
  if (!isAuthenticated) {
    router.push('/login');
    return;
  }

  // 2. Check for active trip
  if (activeTripId) {
    // Add to backend
    await addItineraryItem(activeTripId, {
      dayNumber: 1,
      timeBlock: 'MORNING',
      snapshotTitle: item.title,
      snapshotImageUrl: item.image,
      snapshotLocation: item.location || item.region,
      snapshotCategory: item.category,
    });

    // Add to local store
    addItem({
      id: crypto.randomUUID(),
      poiId: item.id,
      type: mapCategoryToType(item.category),
      title: item.title,
      location: item.location || item.region,
      image: item.image,
    }, activeTripId);
  } else {
    // Show trip selection modal
    setPendingItem(item);
    setShowSelectTripPrompt(true);
  }
};
```

### TripCartDropdown Behavior

1. **On Open**: Fetches trips from backend, maps to local store format
2. **On Create Trip**: Creates in backend, gets ID, updates local store
3. **On Select Trip**: Sets activeTripId in store

```typescript
// On dropdown open
useEffect(() => {
  if (isOpen && isAuthenticated) {
    getUserItineraries().then((response) => {
      const mappedTrips = response.map(t => ({
        id: t.id,
        name: t.title,
        durationDays: t.daysCount,
        items: t.items?.map(item => ({
          id: item.id,
          poiId: item.poiId,
          title: item.snapshotTitle || item.notes,
          location: item.snapshotLocation,
          // ...
        })) || []
      }));
      setTrips(mappedTrips);
    });
  }
}, [isOpen, isAuthenticated]);
```

---

## Known Limitations

### 1. Mock POI Data
- POIs are hardcoded in `data/attractions.ts`
- No dynamic loading from backend
- Limited filtering/search capabilities

### 2. Zustand Persistence Issues
- localStorage can get stale
- Cleared localStorage breaks trip references
- Need to validate activeTripId on mount

### 3. No Optimistic Updates
- Wait for backend response before updating UI
- No rollback on failure

### 4. Limited Error Handling
- Basic toast notifications
- No retry logic
- No offline queue

### 5. Map Performance
- All POIs rendered at once
- No clustering for dense areas
- SSR disabled for Leaflet

### 6. No Image Optimization
- Static images in `/public`
- No Next.js Image optimization for external URLs

---

## AI Chat Integration

### Current Implementation

The Trip Planner integrates with the global Piyoway AI chatbot for contextual suggestions.

#### ChatContext (`/context/ChatContext.tsx`)

```typescript
interface ChatContextType {
    isOpen: boolean;
    prefill: string;                    // Pre-filled message
    openChat: (message?: string) => void;
    closeChat: () => void;
    clearPrefill: () => void;
}
```

#### Usage in AddPlacesStep

```typescript
import { useChat } from '../../../context/ChatContext';

const { openChat } = useChat();

// Build trip context from current itinerary
const buildTripContext = () => {
    const tripName = tripData?.title || 'my trip';
    const daysCount = tripData?.daysCount || 3;
    const placeNames = items.map(i => i.snapshotTitle).filter(Boolean).join(', ');
    
    if (placeNames) {
        return `I'm planning a ${daysCount}-day trip to Galle called "${tripName}". I've already added: ${placeNames}.`;
    }
    return `I'm planning a ${daysCount}-day trip to Galle called "${tripName}".`;
};

// Open chatbot with context + specific question
const askAI = (prompt: string) => {
    const context = buildTripContext();
    openChat(`${context} ${prompt}`);
};
```

#### Current Quick Prompts (Hardcoded)

| Button Label | Prompt Sent |
|--------------|-------------|
| Suggest places to add | "What places should I add to complete my itinerary?" |
| Best beaches nearby? | "What are the best beaches near Galle for my trip?" |
| Food recommendations? | "Where should I eat during my trip? Any local food recommendations?" |
| Review my itinerary | "Review my current itinerary and suggest improvements or things I might be missing." |

### Future: Dynamic AI Prompts

The quick prompts should be **dynamically generated** based on:

1. **Cart contents** – What categories are missing?
2. **Trip duration** – Suggest time-appropriate activities
3. **Time balance** – Are mornings/evenings balanced?
4. **Location clusters** – Suggest nearby places

#### Implementation Plan

```typescript
// Future: /lib/generateSmartPrompts.ts

interface SmartPrompt {
    label: string;
    prompt: string;
    priority: number;
}

export function generateSmartPrompts(tripData: TripData): SmartPrompt[] {
    const prompts: SmartPrompt[] = [];
    const items = tripData.items || [];
    const categories = items.map(i => i.snapshotCategory?.toLowerCase()).filter(Boolean);
    const spotsLeft = (tripData.daysCount * 3) - items.length;
    
    // 1. Category gap analysis
    const hasBeach = categories.some(c => c.includes('beach'));
    const hasFood = categories.some(c => c.includes('restaurant') || c.includes('food'));
    const hasHistoric = categories.some(c => c.includes('heritage') || c.includes('historic'));
    
    if (!hasBeach && spotsLeft > 0) {
        prompts.push({
            label: 'Add a beach visit?',
            prompt: 'Recommend a beach to add to my trip. I haven\'t included any beach time yet.',
            priority: 1
        });
    }
    
    if (!hasFood) {
        prompts.push({
            label: 'Where to eat?',
            prompt: 'Suggest restaurants or food spots that fit my itinerary.',
            priority: 2
        });
    }
    
    // 2. Time balance analysis
    const timeBlocks = items.map(i => i.timeBlock);
    const mornings = timeBlocks.filter(t => t === 'MORNING').length;
    const evenings = timeBlocks.filter(t => t === 'EVENING').length;
    
    if (mornings > evenings * 2) {
        prompts.push({
            label: 'Evening activities?',
            prompt: 'I have mostly morning activities. What can I do in the evenings in Galle?',
            priority: 1
        });
    }
    
    // 3. Capacity-based prompts
    if (spotsLeft <= 2) {
        prompts.push({
            label: 'Is my trip complete?',
            prompt: 'Review my nearly-full itinerary. Am I missing anything essential?',
            priority: 1
        });
    } else if (items.length === 0) {
        prompts.push({
            label: 'Where to start?',
            prompt: 'What are the must-see places for a first-time visitor to Galle?',
            priority: 1
        });
    }
    
    // 4. Day-specific suggestions
    const daysWithoutItems = [];
    for (let day = 1; day <= tripData.daysCount; day++) {
        if (!items.some(i => i.dayNumber === day)) {
            daysWithoutItems.push(day);
        }
    }
    
    if (daysWithoutItems.length > 0) {
        prompts.push({
            label: `Plan Day ${daysWithoutItems[0]}`,
            prompt: `Help me plan Day ${daysWithoutItems[0]} of my trip. What should I do?`,
            priority: 2
        });
    }
    
    // Sort by priority and return top 4
    return prompts.sort((a, b) => a.priority - b.priority).slice(0, 4);
}
```

#### Component Usage

```tsx
// In AddPlacesStep.tsx
import { generateSmartPrompts } from '../../../lib/generateSmartPrompts';

const smartPrompts = useMemo(() => {
    if (!tripData) return [];
    return generateSmartPrompts(tripData);
}, [tripData]);

// Render dynamic buttons
{smartPrompts.map((prompt, idx) => (
    <button
        key={idx}
        onClick={() => askAI(prompt.prompt)}
        className="btn btn-sm btn-ghost ..."
    >
        <MessageCircle className="w-4 h-4 mr-2 text-primary" />
        <span className="text-xs">{prompt.label}</span>
    </button>
))}
```

#### Prompt Generation Rules

| Condition | Generated Prompt |
|-----------|------------------|
| No items yet | "What are the must-see places for a first-time visitor?" |
| No beach activities | "Recommend a beach to add to my trip" |
| No food/restaurants | "Suggest restaurants or food spots" |
| Heavy mornings, light evenings | "What can I do in the evenings?" |
| Almost full (1-2 spots left) | "Review my nearly-full itinerary" |
| Empty day(s) | "Help me plan Day X" |
| All heritage, no nature | "Any nature spots near my heritage sites?" |
| Long trip (5+ days) | "Day trip options from Galle?" |

---

## Future Improvements

### Priority 1: Critical

| Improvement | Description |
|-------------|-------------|
| **Fetch POIs from Backend** | Replace mock data with API calls |
| **Dynamic AI Prompts** | Generate smart prompts based on cart contents (see AI Chat Integration section) |
| **Error Boundary** | Graceful error handling UI |
| **Loading States** | Skeleton loaders for better UX |

### Priority 2: High

| Improvement | Description |
|-------------|-------------|
| **Optimistic Updates** | Update UI immediately, rollback on error |
| **Infinite Scroll** | Paginated POI loading |
| **Search Improvements** | Debounced, fuzzy search |
| **PWA Offline** | Service worker caching |

### Priority 3: Medium

| Improvement | Description |
|-------------|-------------|
| **Map Clustering** | Cluster dense POI markers |
| **Image CDN** | Use Cloudinary or similar |
| **i18n Support** | Multi-language support |
| **Trip Drag-and-Drop** | Reorder items visually |

### Priority 4: Post-MVP

| Improvement | Description |
|-------------|-------------|
| **React Native App** | Native mobile experience |
| **Real-time Sync** | WebSocket for live updates |
| **Social Features** | Share trips, follow users |

---

## Environment Variables

```env
# apps/web/.env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

---

## Commands Reference

```bash
cd apps/web

# Development
npm run dev          # Start dev server at :3000
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `app/explore/page.tsx` | Main explore page with trip cart integration |
| `components/explore/TripCartDropdown.tsx` | Trip selection/creation dropdown |
| `components/planner/steps/AddPlacesStep.tsx` | Step 2 of trip planner with AI integration |
| `store/tripCartStore.ts` | Zustand store for trip state |
| `services/trip.service.ts` | API calls for itineraries |
| `lib/api-client.ts` | Auth-aware fetch wrapper |
| `lib/generateSmartPrompts.ts` | (Future) Dynamic AI prompt generator |
| `context/ChatContext.tsx` | Global chatbot state and openChat function |
| `data/attractions.ts` | Mock POI data |
| `components/planner/tripCartTypes.ts` | TypeScript interfaces |
