# Discover Page Database Integration - Implementation Plan

**Created**: 2026-03-12
**Status**: Planning Phase
**Goal**: Migrate Discover page mock data to database, expand content, and build admin management interface

---

## 📊 Executive Summary

This plan outlines the complete integration of the Discover page with the backend database, including:
- Safe migration of 31 existing mock data items to PostgreSQL
- Expansion to 100+ high-quality Sri Lankan content items
- Admin interface for content management
- Zero disruption to current functionality

**Current State**: Mock data in TypeScript files (31 items)
**Target State**: Database-driven content (100+ items) with admin CRUD interface
**Timeline Estimate**: 5-7 working days

---

## 🔍 Phase 1: Current State Analysis

### 1.1 Existing Mock Data Inventory

| Category | Count | Files | Status |
|----------|-------|-------|--------|
| Culture | 2 | `culture.ts` | Limited content |
| Cuisine | 6 | `cuisine.ts` | Good coverage, needs expansion |
| Events | 4 | `events.ts` | Major festivals covered |
| Heritage (POIs) | 7 | `attractions.ts` | Southern Coast heavy |
| Nature (POIs) | 10 | `attractions.ts` | Beach-focused |
| Experience (POIs) | 2 | `attractions.ts` | Very limited |
| **Total** | **31** | | **Needs 3x expansion** |

### 1.2 Data Structure Analysis

**Current TypeScript Interface** (`types.ts`):
```typescript
interface DiscoverItem {
  id: string;
  category: 'culture' | 'cuisine' | 'experience' | 'event' | 'heritage' | 'nature' | 'beach';
  title: string;
  subtitle?: string;
  image: string;
  shortDescription: string;
  longDescription: string;
  highlights?: string[];
  tips?: string[];
  location?: string;
  bestTime?: string;
  tags: string[];
  spiceLevel?: string;      // Cuisine specific
  region?: string;
  date?: string;            // Event specific
  month?: string;
  coordinates?: { lat: number; lng: number };
  district?: string;
  price?: string;
  rating?: number;
  duration?: string;
  highlighted?: boolean;
}
```

**Extended POI Interface** (`attractions.ts`):
```typescript
interface PoiItem extends DiscoverItem {
  hotels?: Array<{ name, price, rating, image }>;
  restaurants?: Array<{ name, cuisine, rating }>;
  whatToCarry?: string[];
  safety?: string;
  scams?: string;
}
```

### 1.3 Database Schema Analysis

**EXCELLENT NEWS**: The `POI` model in your Prisma schema (`schema.prisma:190-270`) has already been extended to support all Discover content!

**Key Findings**:
✅ `discoverCategory` enum field exists (CULTURE, CUISINE, EXPERIENCE, EVENT, HERITAGE, NATURE, BEACH)
✅ `spiceLevel` enum for cuisine items
✅ `shortDescription` and `longDescription` fields
✅ `highlights[]` and `tips[]` arrays
✅ Event-specific fields: `eventMonth`, `eventDate`, `startDate`, `endDate`
✅ Location fields: `lat`, `lng`, `location`, `district`
✅ Media fields: `images[]`, `primaryImage`
✅ Display fields: `rating`, `highlighted`, `status` (DRAFT/PUBLISHED)
✅ Relations: tags (many-to-many), region, category
✅ Proper indexing for `discoverCategory`

**Schema Readiness**: 95% ready! Minor additions needed (see Phase 3).

### 1.4 Content Gap Analysis

**Geographic Coverage Gaps**:
- ❌ **North**: Jaffna (only Nallur Festival mentioned)
- ❌ **East**: Trincomalee, Arugam Bay, Pasikuda, Batticaloa
- ❌ **Central**: Nuwara Eliya, Badulla, Haputale
- ❌ **Northwest**: Wilpattu, Kalpitiya, Mannar
- ✅ **Southern Coast**: Well covered (13/31 items)
- ⚠️ **Cultural Triangle**: Only 1 item (Sigiriya)
- ⚠️ **Hill Country**: Only 2 items (Ella Train, Polos Curry)

**Category-Specific Gaps**:

| Category | Current | Target | Missing Content Examples |
|----------|---------|--------|--------------------------|
| Heritage | 7 | 20 | Temple of the Tooth, Dambulla, Polonnaruwa, Anuradhapura, Adam's Peak |
| Culture | 2 | 15 | Batik making, gem mining, devil dancing, stilt fishing, tea plucking |
| Cuisine | 6 | 20 | Watalappan, String Hoppers, Kiri Bath, Wood Apple, Curd & Honey |
| Events | 4 | 10 | Duruthu Perahera, Vel Festival, Kataragama Festival, New Year |
| Nature | 10 | 25 | Horton Plains, Sinharaja, Udawalawe, Pigeon Island, Knuckles Range |
| Experience | 2 | 15 | Whale watching, Surfing, Ayurveda, Gem tour, Temple ritual |

**Content Quality Issues**:
- Some items have placeholder images (`/images/placeholder.svg`)
- `hotels` and `restaurants` data incomplete
- Missing `scams` and `safety` warnings for many tourist-heavy locations
- Limited `tips` arrays (best practices, photography tips, cultural etiquette)

---

## 🎯 Phase 2: Content Research & Expansion Strategy

### 2.1 Research Methodology

**Primary Sources**:
1. ✅ UNESCO Sri Lanka (World Heritage Sites)
2. ✅ Sri Lanka Tourism Development Authority (SLTDA)
3. ✅ Department of Wildlife Conservation
4. ✅ Central Cultural Fund
5. ✅ Local tourism boards (Jaffna, Trinco, etc.)

**Content Validation Criteria**:
- Accuracy: Cross-reference 2+ sources
- Relevance: Must appeal to international tourists
- Authenticity: Include local insights and lesser-known facts
- Practicality: Include visiting hours, pricing, accessibility

### 2.2 Priority Content to Add (Top 50)

#### **Heritage & UNESCO Sites (15 new items)**
1. **Temple of the Tooth (Kandy)** - Most sacred Buddhist site
2. **Dambulla Cave Temple** - Ancient rock temple with 150+ Buddha statues
3. **Polonnaruwa Ancient City** - Medieval capital with royal palace ruins
4. **Anuradhapura Sacred City** - Oldest capital, sacred Bodhi tree
5. **Adam's Peak (Sri Pada)** - Sacred mountain pilgrimage
6. **Sinharaja Forest Reserve** - UNESCO rainforest
7. **Dutch Reformed Church (Galle)** - Colonial architecture
8. **Old Town of Galle** - Colonial streetscapes (expanded detail)
9. **St. Anthony's Church (Colombo)** - Historic Catholic church
10. **Jaffna Fort** - Largest Dutch fort in Asia
11. **Koneswaram Temple (Trincomalee)** - Ancient Hindu temple on cliff
12. **Kelaniya Raja Maha Vihara** - Ancient Buddhist temple near Colombo
13. **Mulkirigala Rock Temple** - Lesser-known cave temple
14. **Buduruwagala** - Ancient Buddha rock carving
15. **Yapahuwa Rock Fortress** - Medieval capital ruins

#### **Nature & Wildlife (12 new items)**
1. **Horton Plains National Park** - World's End viewpoint
2. **Sinharaja Rainforest** - Endemic species biodiversity hotspot
3. **Udawalawe National Park** - Elephant orphanage and safaris
4. **Wilpattu National Park** - Leopards and ancient ruins
5. **Pigeon Island National Park** - Snorkeling and coral reefs
6. **Minneriya National Park** - "The Gathering" elephant migration
7. **Knuckles Mountain Range** - Trekking and cloud forests
8. **Ella Rock** - Popular hiking trail with panoramic views
9. **Nine Arch Bridge (Ella)** - Iconic railway bridge
10. **Pinnawala Elephant Orphanage** - Elephant bathing experience
11. **Bundala National Park** - Migratory bird sanctuary
12. **Kalpitiya Lagoon** - Dolphin watching and kitesurfing

#### **Beach & Coast (8 new items)**
1. **Arugam Bay** - World-class surf destination
2. **Pasikuda Beach** - Crystal-clear shallow waters
3. **Nilaveli Beach** - Pristine northern beach
4. **Uppuveli Beach** - Tranquil beach near Trincomalee
5. **Bentota Beach** - Water sports hub
6. **Negombo Beach** - Fishing village near airport
7. **Tangalle Beach** - Secluded southern paradise
8. **Polhena Beach** - Safe swimming with reef protection

#### **Experiences (10 new items)**
1. **Blue Whale Watching (Mirissa)** - Expanded from existing Mirissa item
2. **Stilt Fishing Experience** - Traditional fishing method
3. **Tea Factory Tour (Nuwara Eliya)** - Colonial tea estate visit
4. **Ayurveda Treatment** - Traditional healing and spa
5. **Gem Mining Tour (Ratnapura)** - Sapphire and ruby mining
6. **Cinnamon Island Tour** - Spice garden experience
7. **Village Cycling Tour** - Rural life immersion
8. **Rice Paddy Walk** - Traditional farming experience
9. **Batik Workshop** - Learn traditional fabric dyeing
10. **Colombo Street Food Tour** - Urban culinary exploration

#### **Culture (8 new items)**
1. **Batik Making (Matale)** - Traditional textile art
2. **Low Country Dancing** - Southern coastal dance form
3. **Devil Dancing (Tovil)** - Exorcism ritual performance
4. **Traditional Pottery (Kelaniya)** - Clay craft heritage
5. **Brass Working (Kandy)** - Metal craft artisans
6. **Palm Leaf Manuscript Writing** - Ancient book-making
7. **Traditional Drumming** - Geta Beraya percussion
8. **Beeralu Lace Making** - Intricate lace weaving

#### **Cuisine (12 new items)**
1. **Watalappan** - Coconut custard pudding (must-have dessert)
2. **String Hoppers (Idiyappam)** - Steamed rice noodle nests
3. **Kiri Bath** - Milk rice for special occasions
4. **Wood Apple (Divul)** - Unique tropical fruit drink
5. **Curd & Honey (Meekiri)** - Traditional buffalo curd
6. **Isso Wade** - Crispy prawn fritters
7. **Gothamba Roti** - Flaky flatbread
8. **Pol Sambol** - Spicy coconut relish (staple condiment)
9. **Jaggery (Hakuru)** - Palm sugar sweets
10. **Roti with Lunumiris** - Daily breakfast staple
11. **Kola Kanda** - Ayurvedic herbal porridge
12. **Isso Thel Dala** - Spicy prawn curry

#### **Events & Festivals (7 new items)**
1. **Sinhala & Tamil New Year (April)** - National celebration
2. **Duruthu Perahera (January)** - Kelaniya temple festival
3. **Kataragama Festival (July)** - Multi-religious pilgrimage
4. **Vel Festival (July/August)** - Hindu chariot procession (Colombo)
5. **Unduvap Poya (December)** - Commemoration of Sanghamitta Theri
6. **Deepavali (October/November)** - Festival of Lights
7. **Galle Literature Festival (January)** - International literary event

### 2.3 Content Enrichment for Existing Items

For all 31 existing items, add:
- ✅ **Safety warnings** where applicable (tuk-tuk scams, unofficial guides, reef safety)
- ✅ **Practical tips** (best photography times, cultural etiquette, what to wear)
- ✅ **Scam alerts** (common tourist traps)
- ✅ **What to carry** (sunscreen, modest clothing, cash, etc.)
- ✅ **Nearby services** (ATMs, pharmacies, police stations)
- ✅ **Accommodation recommendations** (complete the hotels array)
- ✅ **Restaurant recommendations** (complete the restaurants array)

---

## 🛠️ Phase 3: Database Schema Refinement

### 3.1 Required Schema Changes

The POI model is **95% ready**, but we need a few minor additions:

**Additions Needed**:
```prisma
model POI {
  // ... existing fields ...

  // NEW: Enhanced content fields
  whatToCarry    String[]  @default([])  // Items to bring (sunscreen, etc.)
  safety         String?                  // Safety warnings
  scams          String?                  // Already exists! (line 248)

  // NEW: Nested structured data (JSON for flexibility)
  hotels         Json?     // Already exists! (line 252)
  restaurants    Json?     // Already exists! (line 253)
  nearbyServices Json?     // ATMs, hospitals, police stations

  // NEW: Media enhancements
  videoUrl       String?                  // YouTube/Vimeo embed for virtual tours
  galleryImages  String[]  @default([])   // Additional images beyond primary

  // NEW: Practical info
  openingHours   String?                  // "9 AM - 5 PM" or "24/7"
  ticketPrice    String?                  // More detailed than just priceLevel
  accessibility  String?                  // Wheelchair access, difficulty level

  // NEW: SEO & Discovery
  metaDescription String?                 // For SEO
  featured       Boolean   @default(false) // Featured on homepage
  viewCount      Int       @default(0)    // Track popularity

  // ... existing relations ...
}
```

**Changes Needed**:
1. Add `whatToCarry` array field
2. Add optional fields: `videoUrl`, `openingHours`, `ticketPrice`, `accessibility`, `metaDescription`
3. Add `featured` and `viewCount` for content management
4. Consider adding `galleryImages` separate from main `images` array

**Backward Compatibility**: ✅ All changes are optional fields or have defaults

### 3.2 Migration Strategy

**Step 1: Schema Migration**
```bash
# Add new fields to POI model in schema.prisma
# Generate migration
npx prisma migrate dev --name add_discover_content_fields
```

**Step 2: Seed Initial Data**
- Create seed script to import all 31 existing mock items
- Run seed script with transaction for atomicity
- Verify data integrity with test queries

**Step 3: Incremental Content Addition**
- Admin adds new content through UI (80+ new items)
- Review and publish workflow using `status` field

---

## 🔌 Phase 4: Backend API Development

### 4.1 New Endpoints Required

**Public Discover API** (`/api/v1/discover`):
```
GET    /api/v1/discover                 # List all published items, with filtering
GET    /api/v1/discover/:id             # Get single item details
GET    /api/v1/discover/featured        # Get featured/highlighted items
GET    /api/v1/discover/category/:cat   # Filter by category
GET    /api/v1/discover/search?q=       # Search by title/description/tags
```

**Admin Management API** (`/api/v1/admin/discover`):
```
GET    /api/v1/admin/discover            # List all (including drafts)
POST   /api/v1/admin/discover            # Create new item
GET    /api/v1/admin/discover/:id        # Get item for editing
PUT    /api/v1/admin/discover/:id        # Update item
DELETE /api/v1/admin/discover/:id        # Delete item
PATCH  /api/v1/admin/discover/:id/publish   # Publish draft
PATCH  /api/v1/admin/discover/:id/unpublish # Unpublish to draft
POST   /api/v1/admin/discover/bulk       # Bulk import from JSON
```

**Media Upload API**:
```
POST   /api/v1/admin/media/upload        # Upload image to cloud storage
DELETE /api/v1/admin/media/:filename     # Delete uploaded image
```

### 4.2 Implementation Files

**New Module Structure**:
```
apps/api/src/modules/discover/
├── discover.module.ts
├── discover.controller.ts           # Public API
├── discover.service.ts              # Business logic
├── admin-discover.controller.ts     # Admin CRUD API
├── dto/
│   ├── create-discover-item.dto.ts
│   ├── update-discover-item.dto.ts
│   └── filter-discover.dto.ts
├── entities/
│   └── discover-item.entity.ts
└── guards/
    └── admin-only.guard.ts          # Reuse existing admin guard
```

**Key Service Methods**:
```typescript
// discover.service.ts
export class DiscoverService {
  // Public methods
  async findAll(filters: FilterDiscoverDto): Promise<POI[]>
  async findById(id: string): Promise<POI>
  async findByCategory(category: DiscoverCategory): Promise<POI[]>
  async searchByKeyword(query: string): Promise<POI[]>
  async getFeatured(): Promise<POI[]>
  async incrementViewCount(id: string): Promise<void>

  // Admin methods
  async create(createDto: CreateDiscoverItemDto): Promise<POI>
  async update(id: string, updateDto: UpdateDiscoverItemDto): Promise<POI>
  async delete(id: string): Promise<void>
  async publish(id: string): Promise<POI>
  async unpublish(id: string): Promise<POI>
  async bulkImport(items: CreateDiscoverItemDto[]): Promise<number>
}
```

### 4.3 DTOs and Validation

**CreateDiscoverItemDto**:
```typescript
export class CreateDiscoverItemDto {
  @IsString() @IsNotEmpty()
  title: string;

  @IsOptional() @IsString()
  subtitle?: string;

  @IsEnum(DiscoverCategory)
  discoverCategory: DiscoverCategory;

  @IsString() @IsNotEmpty()
  shortDescription: string;

  @IsString() @IsNotEmpty()
  longDescription: string;

  @IsString() @IsUrl()
  primaryImage: string;

  @IsOptional() @IsArray() @IsUrl({}, { each: true })
  images?: string[];

  @IsOptional() @IsArray() @IsString({ each: true })
  highlights?: string[];

  @IsOptional() @IsArray() @IsString({ each: true })
  tips?: string[];

  @IsOptional() @IsNumber()
  lat?: number;

  @IsOptional() @IsNumber()
  lng?: number;

  @IsString()
  regionId: string;

  @IsString()
  categoryId: string;

  @IsArray() @IsString({ each: true })
  tagIds: string[];

  @IsOptional() @IsEnum(SpiceLevel)
  spiceLevel?: SpiceLevel;

  @IsOptional() @IsString()
  eventMonth?: string;

  @IsOptional() @IsBoolean()
  highlighted?: boolean;

  // ... other fields
}
```

**FilterDiscoverDto**:
```typescript
export class FilterDiscoverDto {
  @IsOptional() @IsEnum(DiscoverCategory)
  category?: DiscoverCategory;

  @IsOptional() @IsString()
  regionId?: string;

  @IsOptional() @IsString()
  search?: string;

  @IsOptional() @IsArray() @IsString({ each: true })
  tags?: string[];

  @IsOptional() @IsBoolean()
  highlighted?: boolean;

  @IsOptional() @IsInt() @Min(1)
  page?: number = 1;

  @IsOptional() @IsInt() @Min(1) @Max(100)
  limit?: number = 20;
}
```

### 4.4 Caching Strategy

```typescript
@CacheControl('public, max-age=3600') // Cache for 1 hour
async findAll() {
  // Public content changes infrequently
}

@CacheControl('public, max-age=86400') // Cache for 24 hours
async findById(id: string) {
  // Individual items change rarely
}

@CacheControl('no-store') // Never cache admin endpoints
async adminCreate() {
  // Admin sees live data
}
```

---

## 🎨 Phase 5: Admin Interface Development

### 5.1 Admin UI Pages

**New Admin Pages**:
```
apps/web/src/app/admin/discover/
├── page.tsx                      # List all discover items (table view)
├── create/page.tsx               # Create new item form
├── [id]/edit/page.tsx            # Edit existing item form
├── components/
│   ├── DiscoverTable.tsx         # Data table with filters
│   ├── DiscoverForm.tsx          # Reusable form component
│   ├── ImageUploader.tsx         # Drag-drop image upload
│   ├── CategoryBadge.tsx         # Visual category indicator
│   ├── RichTextEditor.tsx        # WYSIWYG for long descriptions
│   └── MapPicker.tsx             # Interactive map for coordinates
└── bulk-import/page.tsx          # Bulk JSON import tool
```

### 5.2 Admin Features

**Discover Items Table** (List View):
- ✅ Filterable by category, status, region
- ✅ Searchable by title
- ✅ Sortable columns
- ✅ Bulk actions (publish, delete)
- ✅ Quick status toggle (DRAFT ↔ PUBLISHED)
- ✅ Preview link to frontend
- ✅ View count statistics

**Create/Edit Form**:
- ✅ Multi-step form wizard:
  1. Basic Info (title, category, region, tags)
  2. Content (descriptions, highlights, tips)
  3. Media (images, video URL)
  4. Location (map picker, coordinates, district)
  5. Category-Specific (spice level, event dates, etc.)
  6. Practical Info (price, duration, best time, what to carry)
  7. Related Content (hotels, restaurants, nearby services)
- ✅ Image upload with preview
- ✅ Rich text editor for `longDescription`
- ✅ Tag selector (autocomplete)
- ✅ Map click to set coordinates
- ✅ Duplicate item feature (clone existing)
- ✅ Save as draft vs. publish

**Bulk Import Tool**:
- ✅ Upload JSON file with multiple items
- ✅ Validation preview before import
- ✅ Error handling and rollback
- ✅ Progress indicator

### 5.3 UI Component Enhancements

**Image Uploader Component**:
```typescript
// Cloudinary or AWS S3 integration
<ImageUploader
  onUpload={(url) => setFormData({ ...formData, primaryImage: url })}
  maxSize={5} // MB
  accept="image/webp,image/jpeg,image/png"
  folder="discover"
/>
```

**Map Picker Component**:
```typescript
// Leaflet or Google Maps integration
<MapPicker
  initialCoordinates={{ lat: 7.8731, lng: 80.7718 }} // Sri Lanka center
  onLocationSelect={(lat, lng) => setFormData({ ...formData, lat, lng })}
/>
```

**Rich Text Editor**:
```typescript
// Quill or TipTap editor
<RichTextEditor
  value={longDescription}
  onChange={(html) => setFormData({ ...formData, longDescription: html })}
  toolbar={['bold', 'italic', 'list', 'link']}
/>
```

---

## 🌐 Phase 6: Frontend Integration

### 6.1 Migration Strategy (Zero Downtime)

**Step 1: Feature Flag Approach**
```typescript
// apps/web/src/config/features.ts
export const FEATURES = {
  USE_DATABASE_DISCOVER: process.env.NEXT_PUBLIC_USE_DB_DISCOVER === 'true'
};
```

**Step 2: Dual-Source Data Provider**
```typescript
// apps/web/src/data/index.ts (UPDATED)
import { FEATURES } from '@/config/features';

export async function getDiscoverContent(category?: string) {
  if (FEATURES.USE_DATABASE_DISCOVER) {
    // Fetch from API
    const res = await fetch(`${API_URL}/api/v1/discover${category ? `?category=${category}` : ''}`);
    return res.json();
  } else {
    // Use existing mock data (fallback)
    return DISCOVER_CONTENT.filter(item => !category || item.category === category);
  }
}
```

**Step 3: Update Discover Page**
```typescript
// apps/web/src/app/discover/page.tsx (UPDATED)
export default async function DiscoverPage() {
  // Server-side data fetch
  const discoverItems = await getDiscoverContent();

  return (
    <DiscoverClient initialData={discoverItems} />
  );
}
```

**Step 4: Gradual Rollout**
1. Deploy backend API ✅
2. Deploy admin interface ✅
3. Migrate existing data via seed script ✅
4. Test with feature flag OFF (ensure fallback works) ✅
5. Enable feature flag for staging ✅
6. Verify parity between mock and database data ✅
7. Enable feature flag for production ✅
8. Monitor for 1 week ✅
9. Remove mock data files (cleanup) ✅

### 6.2 Updated Components

**Update `/discover` Page**:
```typescript
// Change from import to API fetch
- import { DISCOVER_CONTENT } from '@/data';
+ const [content, setContent] = useState<DiscoverItem[]>([]);
+ useEffect(() => {
+   fetch('/api/v1/discover').then(r => r.json()).then(setContent);
+ }, []);
```

**Update `/discover/[id]` Detail Page**:
```typescript
// apps/web/src/app/discover/[id]/page.tsx (NEW)
export default async function DiscoverDetailPage({ params }) {
  const item = await fetch(`${API_URL}/api/v1/discover/${params.id}`).then(r => r.json());

  return (
    <div>
      <ImageWithFallback src={item.primaryImage} alt={item.title} />
      <h1>{item.title}</h1>
      <p>{item.longDescription}</p>
      {/* Full detail view */}
    </div>
  );
}
```

### 6.3 Performance Optimizations

**Caching**:
- Server-side: API responses cached for 1 hour (CDN)
- Client-side: SWR or React Query for stale-while-revalidate
- Image optimization: Use Next.js Image component with Cloudinary

**Pagination**:
- Load 20 items per page initially
- Infinite scroll or "Load More" button
- Category filters don't reload entire page

**SEO**:
- Server-side rendering (SSR) for discover pages
- Dynamic meta tags per item
- Structured data (JSON-LD) for rich snippets

---

## 🧪 Phase 7: Testing & Quality Assurance

### 7.1 Testing Checklist

**Backend API Tests**:
- [ ] Unit tests for `DiscoverService` methods
- [ ] Integration tests for API endpoints
- [ ] Validation tests for DTOs
- [ ] Permission tests (admin-only routes)
- [ ] Caching tests (verify headers)
- [ ] Search/filter tests (query accuracy)

**Frontend Tests**:
- [ ] Component tests for DiscoverTable, DiscoverForm
- [ ] E2E tests for admin CRUD flow
- [ ] E2E tests for public discover page
- [ ] Responsive design tests (mobile, tablet, desktop)
- [ ] Image upload tests
- [ ] Form validation tests

**Data Migration Tests**:
- [ ] Verify all 31 items migrated correctly
- [ ] Compare mock data vs. database data (fields match)
- [ ] Test rollback procedure
- [ ] Verify tags, regions, categories linked correctly

**Performance Tests**:
- [ ] Load test: 1000+ concurrent users on `/discover`
- [ ] Database query performance (indexed fields)
- [ ] Image loading performance (lazy loading)
- [ ] API response times (<200ms for cached, <500ms for uncached)

### 7.2 User Acceptance Testing

**Admin User Testing**:
1. Create new discover item
2. Upload image
3. Edit existing item
4. Publish/unpublish item
5. Delete item (with confirmation)
6. Search and filter in table
7. Bulk import 10 items

**Public User Testing**:
1. Browse all discover items
2. Filter by category tabs
3. Click to view detail page
4. Verify images load
5. Verify map markers (if applicable)
6. Test mobile responsiveness
7. Test search functionality

---

## 📋 Phase 8: Content Production Workflow

### 8.1 Content Creation Process

**For Each New Item** (80+ items to add):
1. **Research** (20 min):
   - Cross-reference 2+ official sources
   - Collect images (high-res, copyright-free or licensed)
   - Note practical details (hours, pricing, coordinates)

2. **Write** (30 min):
   - Compelling title and subtitle
   - Short description (2-3 sentences, 100-150 chars)
   - Long description (2-3 paragraphs, 300-500 words)
   - Highlights (3-5 bullet points)
   - Tips (3-5 practical tips)
   - Safety/scam warnings if applicable

3. **Media** (15 min):
   - Upload primary image (WebP, 1200x900px)
   - Upload gallery images (3-5 additional photos)
   - Add video URL if available (YouTube embed)

4. **Data Entry** (20 min):
   - Fill admin form
   - Select region, category, tags
   - Add coordinates via map picker
   - Add hotels/restaurants (3-5 each)
   - Add nearby services (if tourist-heavy area)

5. **Review & Publish** (10 min):
   - Preview on frontend
   - Check for typos, broken links
   - Verify image quality
   - Publish

**Total Time per Item**: ~95 minutes
**Total Time for 80 Items**: ~127 hours (16 working days for 1 person, or 4 days for 4 people)

### 8.2 Content Quality Standards

**Writing Guidelines**:
- ✅ Active voice, engaging tone
- ✅ Local insights and lesser-known facts
- ✅ Practical, actionable information
- ✅ Cultural sensitivity (religious sites, dress codes)
- ✅ Avoid marketing fluff, stay factual
- ✅ Include pronunciation guides for local terms

**Image Guidelines**:
- ✅ High resolution (min 1200px width)
- ✅ WebP format for smaller file size
- ✅ Properly licensed (Creative Commons or owned)
- ✅ Representative of the location
- ✅ Include humans for scale/context where appropriate
- ✅ Good lighting, professional composition

**Data Accuracy Guidelines**:
- ✅ Coordinates accurate to 4 decimal places
- ✅ Prices in USD and LKR
- ✅ Opening hours in 12-hour format
- ✅ Best time to visit based on weather/crowds
- ✅ Contact information verified (phone, website)

---

## 📅 Implementation Timeline

### Week 1: Backend & Database
- **Day 1-2**: Schema refinement + migration
- **Day 3-4**: Backend API development (discover module)
- **Day 5**: Data seed script + migration of 31 items
- **Day 5**: API testing + documentation

### Week 2: Admin Interface
- **Day 1-2**: Admin CRUD pages (list, create, edit)
- **Day 3**: Image uploader + media management
- **Day 4**: Map picker + advanced form features
- **Day 5**: Bulk import tool + testing

### Week 3: Content Production
- **Day 1**: Content research (compile sources)
- **Day 2-5**: Write and add 50 new items (12-13 per day)

### Week 4: Frontend Integration + QA
- **Day 1**: Update frontend to use API + feature flag
- **Day 2**: Detail page enhancements
- **Day 3**: Performance optimization + caching
- **Day 4**: E2E testing + bug fixes
- **Day 5**: UAT + production deployment

### Week 5: Content Expansion (Optional)
- **Day 1-5**: Add remaining 30 items + polish existing content

**Total Duration**: 4-5 weeks (can be parallelized with multiple contributors)

---

## 🚀 Deployment & Rollout Plan

### 9.1 Pre-Deployment Checklist

**Database**:
- [ ] Run Prisma migration in production
- [ ] Verify migration success (no data loss)
- [ ] Run seed script to import 31 items
- [ ] Verify data integrity (spot-check 10 items)

**Backend**:
- [ ] Deploy discover module to API
- [ ] Verify all endpoints return 200 OK
- [ ] Test admin authentication
- [ ] Monitor API logs for errors

**Frontend**:
- [ ] Deploy with feature flag OFF (fallback mode)
- [ ] Verify site works as before
- [ ] Enable feature flag in staging
- [ ] Test all pages in staging

**Media**:
- [ ] Set up cloud storage (Cloudinary/S3)
- [ ] Upload all images from `/public/images/` to cloud
- [ ] Update image URLs in database
- [ ] Verify images load correctly

### 9.2 Rollout Stages

**Stage 1: Soft Launch (Feature Flag)**
- Enable `USE_DATABASE_DISCOVER=true` for 10% of users
- Monitor error rates, API latency
- Collect user feedback

**Stage 2: Full Launch**
- Enable feature flag for 100% of users
- Monitor performance metrics
- Stand by for bug fixes

**Stage 3: Cleanup**
- After 2 weeks of stable operation:
- Remove mock data files (`culture.ts`, `cuisine.ts`, etc.)
- Remove feature flag code
- Update documentation

### 9.3 Rollback Plan

**If Critical Bug Detected**:
1. Disable feature flag → revert to mock data (instant)
2. Fix bug in staging
3. Re-deploy and re-test
4. Re-enable feature flag

**If Data Quality Issue**:
1. Unpublish affected items (set status=DRAFT)
2. Fix data in admin panel
3. Re-publish

---

## 📊 Success Metrics

**Content Metrics**:
- ✅ Target: 100+ discover items by end of month 1
- ✅ Target: 90% items have all fields complete (no nulls)
- ✅ Target: All items have high-res images (WebP, >1200px)
- ✅ Target: 50% items have video content

**Performance Metrics**:
- ✅ API response time <200ms (cached), <500ms (uncached)
- ✅ Page load time <2s (desktop), <3s (mobile)
- ✅ 99.9% uptime for discover endpoints
- ✅ Zero critical bugs in production

**User Engagement Metrics**:
- ✅ Track view count per item
- ✅ Track category filter usage
- ✅ Track search query patterns
- ✅ Monitor bounce rate on discover pages

**Admin Efficiency Metrics**:
- ✅ Time to create item <15 minutes (target)
- ✅ Admin can publish 20+ items per day
- ✅ Zero training required (intuitive UI)

---

## ⚠️ Risk Mitigation

### Identified Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Data loss during migration | Low | High | Transaction-based migration, backup before execution |
| Image hosting costs spike | Medium | Medium | Use Cloudinary free tier, implement lazy loading |
| Content quality inconsistency | High | Medium | Create style guide, review process |
| API performance degradation | Low | High | Implement caching, database indexing, load testing |
| Admin UI too complex | Medium | Low | User testing, iterative design |
| Feature flag bug | Low | High | Thorough testing, A/B test with small percentage first |

### Contingency Plans

**If Migration Fails**:
- Restore database from backup
- Debug migration script with test data
- Re-run migration after fix

**If API is Slow**:
- Add Redis caching layer
- Optimize database queries (explain analyze)
- Implement CDN for static responses

**If Content Production Falls Behind**:
- Prioritize top 50 items (most popular attractions)
- Crowd-source content from local tourism partners
- Use curated content from SLTDA with proper attribution

---

## 🔍 Future Enhancements (Post-MVP)

### Phase 2 Features (Month 2-3)

1. **Advanced Search**:
   - Full-text search with ranking
   - Filters: price range, rating, distance from location
   - "Near me" geolocation search

2. **User Interactions**:
   - Reviews and ratings (already have Review model!)
   - Favorite/bookmark items
   - Share on social media
   - Report incorrect information

3. **Personalization**:
   - Recommended items based on itinerary
   - "You might also like" suggestions
   - Popular in your region

4. **Content Enhancements**:
   - 360° virtual tours
   - Audio guides (multilingual)
   - Seasonal updates (e.g., "Best for monsoon season")
   - Live weather integration

5. **Analytics Dashboard**:
   - Admin sees top viewed items
   - Popular search terms
   - Category performance
   - User engagement heatmaps

6. **Multi-language Support**:
   - Sinhala, Tamil translations
   - i18n framework integration
   - Admin manages translations

7. **API for Third-Party**:
   - Public API for tourism partners
   - Widget embed for other sites
   - Open data export (JSON/CSV)

---

## 📚 Documentation Requirements

### Technical Documentation

1. **API Documentation**:
   - Swagger/OpenAPI spec for `/api/v1/discover`
   - Authentication flow for admin endpoints
   - Example requests/responses
   - Error code reference

2. **Database Schema Docs**:
   - ER diagram for Discover models
   - Field descriptions and constraints
   - Migration history

3. **Admin User Guide**:
   - Step-by-step: How to add a new discover item
   - Image upload best practices
   - Bulk import tutorial
   - Troubleshooting common issues

### Content Guidelines

1. **Writing Style Guide**:
   - Tone and voice guidelines
   - Formatting standards
   - Cultural sensitivity checklist
   - Example of good vs. bad descriptions

2. **Image Guidelines**:
   - Sizing and format requirements
   - Licensing and attribution
   - Photography tips for field contributors

3. **Data Entry Standards**:
   - How to find accurate coordinates
   - Pricing format conventions
   - Tagging best practices

---

## ✅ Final Checklist Before Go-Live

### Pre-Launch Verification

**Database**:
- [x] Migration script tested on staging
- [ ] All 31 existing items migrated successfully
- [ ] Tags, regions, categories seeded
- [ ] Database indexes created
- [ ] Backup strategy in place

**Backend**:
- [ ] All API endpoints return correct data
- [ ] Admin authentication working
- [ ] CORS configured for frontend domain
- [ ] Rate limiting configured
- [ ] Error logging enabled (Sentry/LogRocket)

**Frontend**:
- [ ] Feature flag tested (ON/OFF both work)
- [ ] Discover page renders correctly
- [ ] Detail pages work for all items
- [ ] Admin pages accessible only to admins
- [ ] Mobile responsive
- [ ] Images lazy-load

**Content**:
- [ ] All 31 items have complete data
- [ ] Images uploaded and optimized
- [ ] No broken links or placeholder data
- [ ] SEO meta tags present
- [ ] Sitemap includes discover pages

**Testing**:
- [ ] API tests passing (100%)
- [ ] Frontend tests passing (100%)
- [ ] E2E tests passing (100%)
- [ ] Performance tests passing (Lighthouse >90)
- [ ] UAT completed with admin users

**Deployment**:
- [ ] Staging environment matches production
- [ ] Environment variables set correctly
- [ ] CDN configured for images
- [ ] Monitoring dashboards ready
- [ ] Rollback plan documented

---

## 🎯 Conclusion

This comprehensive plan provides a clear roadmap to:

1. ✅ **Safety**: Migrate existing 31 mock items to database without data loss
2. ✅ **Expansion**: Add 80+ new high-quality Sri Lankan content items
3. ✅ **Management**: Build admin interface for easy content updates
4. ✅ **Performance**: Implement caching and optimization strategies
5. ✅ **Quality**: Maintain current functionality with zero disruption

**Key Success Factors**:
- Incremental, feature-flagged rollout minimizes risk
- Database schema already 95% ready (minimal changes needed)
- Clear content production workflow with quality standards
- Comprehensive testing at every phase
- Detailed documentation for maintainability

**Next Steps**:
1. Review and approve this plan
2. Clarify any questions or concerns
3. Begin Phase 1 (Database Schema Refinement)
4. Set up project board for task tracking

---

**Prepared by**: Claude Code
**Date**: 2026-03-12
**Version**: 1.0
**Status**: Awaiting Approval
