# Discover Page Integration - Step-by-Step Implementation Plan

## 📋 Overview
Integrate the Discover page with database backend, following the **exact same patterns as the Explore page** for consistency. Focus on detailed internal pages with comprehensive information including safety, tips, transport (PickMe/Uber), and accommodation.

---

## 🎯 Primary Goals

1. ✅ **Migrate ALL mock data** to database (~40 items from culture, cuisine, experiences, events)
2. ✅ **Admin editing interface** - Same toolbar/modal pattern as Explore page
3. ✅ **Detailed internal pages** - Safety, tips, transport (PickMe/Uber), stay places
4. ✅ **Consistent wording** - Match Explore page terminology exactly
5. ✅ **Use existing tools** - Cloudinary(images) + Leaflet (maps)

---

## 📊 Current Status

### ✅ Completed
- Database schema updated
- Migration applied
- Backend API endpoints created
- Frontend fetching from API
- Basic seed script (6 items only)

### 🔴 To Do
- Complete seed script with ALL mock data (~40 items)
- Add transport/stay fields to schema  
- Create detail page (like Explore detail page)
- Build admin toolbar + edit modal
- Add comprehensive content (safety, transport, stay info)

---

## 🔑 Key Patterns from Explore Page

### File Structure Pattern:
```
Explore Page:
- /explore/page.tsx → List view + AdminToolbar
- /explore/[id]/page.tsx → Detail view + AdminPoiActions
- /components/admin/AdminToolbar.tsx → Floating admin controls
- /components/admin/AdminPoiEditModal.tsx → Edit form with tabs
- /components/admin/AdminPoiActions.tsx → Inline edit/delete buttons

Discover Page (to create):
- /discover/page.tsx → ✅ Already has list, needs AdminToolbar
- /discover/[id]/page.tsx → ⏳ Create detail view
- /components/admin/AdminDiscoverToolbar.tsx → ⏳ Clone pattern
- /components/admin/AdminDiscoverEditModal.tsx → ⏳ Clone pattern  
- /components/admin/AdminDiscoverActions.tsx → ⏳ Clone pattern
```

### Consistent Terminology:
| Context | Use This | NOT This |
|---------|----------|----------|
| General reference | "Place" | "Item", "Destination" |
| Content | "Description" | "Details", "Info" |
| Visitor advice | "Tips" | "Suggestions", "Advice" |
| Safety | "Safety" or "Warnings" | "Cautions" |
| Transport | "Getting There" | "Transportation", "How to Get There" |
| Accommodation | "Where to Stay" | "Accommodation", "Hotels" |
| Food places | "Where to Eat" | "Dining", "Restaurants" |

---

## 📝 Implementation Steps

### **STEP 1: Enhance Database Schema** (30 min)

Add fields for transport, stay, and important places to POI model.

**File**: `apps/api/prisma/schema.prisma`

**Add to POI model:**
```prisma
model POI {
  // ... existing fields ...
  
  // NEW: Transport & logistics
  transportOptions    Json?  // { pickMe, uber, localBus, train, tips[] }
  gettingThere        String?  // How to reach this place
  
  // NEW: Accommodation & dining
  stayRecommendations Json?  // [{ name, type, priceRange, distance, notes }]
  
  // NEW: Contextual info
  importantPlaces     Json?  // [{ name, type, distance, description }]
}
```

**Run migration:**
```bash
cd apps/api
npx prisma migrate dev --name add_discover_transport_fields
npx prisma generate
```

---

### **STEP 2: Complete Seed Script** (1.5 hours)

Migrate ALL mock data with enhanced information.

**File**: `apps/api/prisma/seeds/discover-content.seed.ts`

**Sample enhanced data structure:**

```typescript
// Example: Kottu Roti (Cuisine)
{
  title: 'Kottu Roti',
  category: 'cuisine',
  discoverCategory: DiscoverCategory.CUISINE,
  spiceLevel: SpiceLevel.HOT,
  
  shortDescription: 'Chopped flatbread stir-fried with vegetables...',
  longDescription: 'Kottu Roti is the quintessential Sri Lankan...',
  
  // Transport info
  transportOptions: {
    pickMe: true,
    uber: true,
    localBus: true,
    train: false,
    tips: [
      'PickMe and Uber widely available in Colombo',
      'Street stalls concentrated near Galle Face Green',
      'Best time: 7-10 PM when freshly prepared'
    ]
  },
  
  // Where to try it
  stayRecommendations: [
    {
      name: 'Pilawoos Restaurant',
      type: 'restaurant',
      priceRange: 'LOW',
      distance: '2km from Fort',
      notes: 'Legendary late-night spot, open until 2 AM'
    }
  ],
  
  // Important context
  importantPlaces: [
    {
      name: 'Galle Face Green',
      type: 'landmark',
      distance: 'walking',
      description: 'Best street food area, tourist-friendly'
    }
  ],
  
  tips: [
    'Specify spice level when ordering',
    'Try "cheese kottu" for milder version',
    'Eat with hands like locals'
  ],
  
  warnings: [
    'Choose busy stalls for better hygiene',
    'Agree on price before ordering'
  ]
}

// Example: Kandy Perahera (Event)
{
  title: 'Kandy Esala Perahera',
  category: 'event',
  discoverCategory: DiscoverCategory.EVENT,
  eventMonth: 'July/August',
  eventDate: 'Jul — Aug (10 nights)',
  
  transportOptions: {
    pickMe: true,
    uber: false, // Not in Kandy
    localBus: true,
    train: true,
    tips: [
      'Train from Colombo takes 3 hours - book 30 days ahead',
      'PickMe available in Kandy city center',
      'Arrive by 5 PM for viewing spots',
      'Return trains fully booked - consider staying overnight'
    ]
  },
  
  stayRecommendations: [
    {
      name: 'Queens Hotel',
      type: 'hotel',
      priceRange: 'MEDIUM',
      distance: 'opposite temple',
      notes: 'Balcony views of procession, book 6 months ahead'
    }
  ],
  
  warnings: [
    'Extreme crowds - secure valuables',
    'Book accommodation 6 months in advance',
    'Dress modestly (shoulders and knees covered)',
    'No flash photography during sacred moments'
  ],
  
  tips: [
    'Paid seating: LKR 5000-10000 through hotels',
    'Free street viewing - arrive by 4 PM',
    'Best nights: final 5 of the festival',
    'Download offline maps - network congestion'
  ]
}
```

**Run seed:**
```bash
npx ts-node prisma/seeds/discover-content.seed.ts
```

**Expected output: ~40 items created**

---

### **STEP 3: Create Detail Page** (2 hours)

Build internal detail page following Explore page pattern.

**File**: `apps/web/src/app/discover/[id]/page.tsx`

**Pattern**: Mirror `/explore/[id]/page.tsx` structure

**Sections (in order):**

1. **Hero Image** - Full-width with title overlay
2. **Quick Info Cards** - Location, Best Time, Duration, etc.
3. **Description** - Short + expandable long description
4. **Highlights** - Bullet points with icons
5. **✨ Getting There (NEW)** - Transport badges + tips
6. **✨ Safety & Tips (NEW)** - Warnings + practical advice
7. **✨ Where to Stay/Eat (NEW)** - Recommendations with prices
8. **✨ Important Places Nearby (NEW)** - Context locations
9. **Interactive Map** - Leaflet map with markers
10. **Tags & Related** - Tag chips + similar items

**Key components to create:**

```tsx
// apps/web/src/components/discover/TransportBadges.tsx
function TransportBadges({ transportOptions }) {
  return (
    <div className="flex gap-2">
      {transportOptions.pickMe && <Badge icon={<Car />}>PickMe Available</Badge>}
      {transportOptions.uber && <Badge icon={<Car />}>Uber Available</Badge>}
      {transportOptions.localBus && <Badge icon={<Bus />}>Local Bus</Badge>}
      {transportOptions.train && <Badge icon={<Train />}>Train</Badge>}
    </div>
  );
}

// apps/web/src/components/discover/StayRecommendations.tsx
function StayRecommendations({ recommendations }) {
  return recommendations.map(rec => (
    <Card key={rec.name}>
      <Hotel icon /> {rec.name}
      <PriceRange level={rec.priceRange} />
      <Distance>{rec.distance}</Distance>
      <Notes>{rec.notes}</Notes>
    </Card>
  ));
}

// apps/web/src/components/discover/ImportantPlaces.tsx  
function ImportantPlaces({ places }) {
  return places.map(place => (
    <div key={place.name}>
      <Icon type={place.type} />
      <Name>{place.name}</Name>
      <Description>{place.description}</Description>
    </div>
  ));
}
```

**Admin integration:**
```tsx
import { AdminDiscoverActions } from '@/components/admin/AdminDiscoverActions';

// In detail page
{user?.role === 'ADMIN' && (
  <AdminDiscoverActions 
    itemId={params.id}
    onEdit={() => router.refresh()}
    onDelete={() => router.push('/discover')}
  />
)}
```

---

### **STEP 4: AdminToolbar for Discover** (1 hour)

Clone Explore AdminToolbar pattern.

**File**: `apps/web/src/components/admin/AdminDiscoverToolbar.tsx`

**Pattern**: Exact copy of `AdminToolbar.tsx` but for discover endpoints

```tsx
// Clone from AdminToolbar.tsx
export function AdminDiscoverToolbar({
  onRefresh,
  selectedIds,
  onToggleSelect,
  isSelectMode,
  onClearSelection
}) {
  // Same UI structure
  // Change: Use discover API endpoints
  // Change: Open AdminDiscoverEditModal instead of AdminPoiEditModal
}
```

**Add to discover list page:**

```tsx
// apps/web/src/app/discover/page.tsx

import { AdminDiscoverToolbar } from '@/components/admin/AdminDiscoverToolbar';

export default function DiscoverPage() {
  const [selectedIds, setSelectedIds] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);
  
  return (
    <>
      <Header />
      
      {/* Add toolbar here */}
      <AdminDiscoverToolbar
        onRefresh={() => fetchDiscoverContent()}
        selectedIds={selectedIds}
        isSelectMode={isSelectMode}
        onToggleSelect={() => setIsSelectMode(!isSelectMode)}
        onClearSelection={() => setSelectedIds([])}
      />
      
      {/* Rest of page... */}
    </>
  );
}
```

---

### **STEP 5: Admin Edit Modal** (2 hours)

Create admin editing interface.

**File**: `apps/web/src/components/admin/AdminDiscoverEditModal.tsx`

**Pattern**: Based on `AdminPoiEditModal.tsx`

**Tabs:**

**Tab 1: Basic Info**
- Title, Subtitle
- Category dropdown (Culture, Cuisine, Experience, Event)
- Region, Location
- Coordinates with Leaflet map picker

**Tab 2: Content**
- Short description (150 chars)
- Long description (500 chars)
- Highlights (array)
- Tips (array)
- Warnings (array)

**Tab 3: Images**
- Primary image (Cloudinary upload)
- Gallery images (Cloudinary multi-upload)

**Tab 4: Category-Specific**
- IF Cuisine: Spice level, Price
- IF Event: Month, Dates, Duration
- IF Experience: Duration, Difficulty  
- IF Culture: Historical period

**Tab 5: Transport & Stay** ⭐ NEW
- Transport checkboxes: ☑ PickMe ☑ Uber ☑ Bus ☑ Train
- Transport tips (array input)
- Getting there (textarea)
- Stay recommendations (repeatable fields):
  - Name, Type, Price Range, Distance, Notes
  - + Add another button
- Important places (repeatable):
  - Name, Type, Distance, Description
  - + Add another button

**Tab 6: SEO**
- Tags (multi-select)
- Highlighted checkbox
- Status (Published/Draft)

**Cloudinary integration** (same as Explore):
```tsx
const handleImageUpload = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const result = await uploadImage(formData);
  setForm({ ...form, primaryImage: result.url });
};
```

**Leat map picker** (reuse existing component):
```tsx
import LocationPicker from '@/components/admin/LocationPicker';

<LocationPicker
  initialLat={form.lat}
  initialLng={form.lng}
  onLocationChange={(lat, lng) => setForm({ ...form, lat, lng })}
/>
```

---

### **STEP 6: Admin Actions Component** (30 min)

Inline edit/delete buttons on cards.

**File**: `apps/web/src/components/admin/AdminDiscoverActions.tsx`

**Pattern**: Clone `AdminPoiActions.tsx`

```tsx
export function AdminDiscoverActions({ 
  itemId, 
  onEdit, 
  onDelete 
}) {
  const { user } = useAuth();
  
  if (!user || user.role !== 'ADMIN') return null;
  
  return (
    <div className="admin-actions">
      <button onClick={() => handleEdit(itemId)}>
        <Edit className="w-4 h-4" /> Edit
      </button>
      <button onClick={() => handleDelete(itemId)}>
        <Trash2 className="w-4 h-4" /> Delete
      </button>
    </div>
  );
}
```

**Add to discover cards:**
```tsx
// In discover page card
<AdminDiscoverActions
  itemId={item.id}
  onEdit={() => openEditModal(item.id)}
  onDelete={() => refreshList()}
/>
```

---

### **STEP 7: API Service Functions** (30 min)

Admin API calls.

**File**: `apps/web/src/lib/api/discover.ts`

**Add functions:**
```typescript
// Create
export async function createDiscoverItem(
  data: CreateDiscoverItemDto,
  token: string
): Promise<DiscoverItem> {
  const response = await fetch(`${API_BASE}/discover`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  return response.json();
}

// Update
export async function updateDiscoverItem(
  id: string,
  data: UpdateDiscoverItemDto,
  token: string
): Promise<DiscoverItem> {
  const response = await fetch(`${API_BASE}/discover/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });
  return response.json();
}

// Delete
export async function deleteDiscoverItem(
  id: string,
  token: string
): Promise<void> {
  await fetch(`${API_BASE}/discover/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
}

// Image upload (reuse existing Cloudinary endpoint)
export async function uploadDiscoverImage(
  file: File,
  token: string
): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch(`${API_BASE}/admin/upload`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  return response.json();
}
```

---

### **STEP 8: Testing Checklist** (1 hour)

**As Admin:**
- [ ] Create new item via modal
- [ ] Upload image (Cloudinary)
- [ ] Pick location on map (Leaflet)
- [ ] Add transport options
- [ ] Add stay recommendations  
- [ ] Edit existing item
- [ ] Delete item
- [ ] Bulk delete
- [ ] Toggle status

**As Visitor:**
- [ ] Browse by category
- [ ] View detail page
- [ ] See transport badges
- [ ] View stay recommendations
- [ ] See map with markers
- [ ] Navigate to related items

**Mobile:**
- [ ] Admin toolbar responsive
- [ ] Edit modal scrollable
- [ ] Detail page stacks properly
- [ ] Map touch-friendly

---

## 📊 File Checklist

### Backend
- [x] `schema.prisma` - Add transport/stay fields
- [x] `discover-content.seed.ts` - Complete with all data
- [x] `discover.service.ts` - Already done
- [x] `discover.controller.ts` - Already done
- [x] `discover-item.dto.ts` - Enhance with new fields

### Frontend - Pages
- [ ] `/discover/page.tsx` - Add AdminToolbar
- [ ] `/discover/[id]/page.tsx` - Create detail page

### Frontend - Admin Components
- [ ] `AdminDiscoverToolbar.tsx` - Clone AdminToolbar
- [ ] `AdminDiscoverEditModal.tsx` - Clone AdminPoiEditModal
- [ ] `AdminDiscoverActions.tsx` - Clone AdminPoiActions

### Frontend - Discover Components
- [ ] `TransportBadges.tsx` - Show transport availability
- [ ] `StayRecommendations.tsx` - Display stay options
- [ ] `ImportantPlaces.tsx` - Show nearby places
- [ ] `DiscoverDetailMap.tsx` - Map with markers

### Services
- [ ] `discover.ts` - Add admin API functions

---

## ⏱️ Time Estimate

| Step | Task | Duration |
|------|------|----------|
| 1 | Schema enhancement | 30 min |
| 2 | Complete seed script | 1.5 hours |
| 3 | Detail page | 2 hours |
| 4 | Admin toolbar | 1 hour |
| 5 | Edit modal | 2 hours |
| 6 | Admin actions | 30 min |
| 7 | API service | 30 min |
| 8 | Testing | 1 hour |
| **Total** | | **9 hours** |

---

## 🚀 Ready to Start?

**I will proceed with:**

1. ✅ Schema update (add transport/stay fields)
2. ✅ Complete seed script (all 40+ items)
3. ✅ Create detail page
4. ✅ Build admin interface
5. ✅ Test everything

**Next command: Start with Step 1 - Schema enhancement**

---
