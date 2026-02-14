## **Database ERD \+ Prisma schema draft (Galle MVP)**

Below is a **practical ERD (text)** \+ a **Prisma schema** you can implement immediately for NestJS.

---

# **1\) ERD (text form)**

### **Users & profile**

* **User** 1 — 1 **Profile**  
* **User** 1 — \* **Review**  
* **User** 1 — \* **ReviewReport**  
* **User** 1 — \* **Itinerary**

### **Content**

* **Region** 1 — \* **POI**  
* **Category** 1 — \* **POI**  
* **POI** \* — \* **Tag** (via **POITag**)  
* **Region** 1 — \* **Tip**  
* **Region** 1 — \* **FoodItem**  
* **FoodItem** \* — \* **Tag** (via **FoodTag**)  
* **Region** 1 — \* **Event**  
* **Region** 1 — \* **Listing**

### **Reviews (polymorphic target)**

* **Review** targets either:  
  * a **POI** (targetType \= POI, targetId \= poi.id), or  
  * a **Listing** (targetType \= LISTING, targetId \= listing.id)

### **Itinerary**

* **Itinerary** 1 — \* **ItineraryItem**  
* Each **ItineraryItem** optionally references a **POI** (recommended)

---

# **2\) Prisma schema (draft)**

Save as prisma/schema.prisma. Adjust naming conventions if you prefer snake\_case.  
generator client {  
  provider \= "prisma-client-js"  
}

datasource db {  
  provider \= "postgresql"  
  url      \= env("DATABASE\_URL")  
}

/\* \=========================  
   Enums  
\========================= \*/

enum UserRole {  
  TOURIST  
  ADMIN  
  MODERATOR  
}

enum PublishStatus {  
  DRAFT  
  PUBLISHED  
}

enum ReviewStatus {  
  VISIBLE  
  HIDDEN  
  PENDING  
}

enum ReviewTargetType {  
  POI  
  LISTING  
}

enum ListingType {  
  HOTEL  
  GUIDE  
  RENTAL  
}

enum BudgetRange {  
  LOW  
  MEDIUM  
  HIGH  
}

enum TravelStyle {  
  SOLO  
  COUPLE  
  GROUP  
}

enum TipType {  
  ARRIVAL  
  SAFETY  
  SCAM  
  ETIQUETTE  
  TRANSPORT  
  MONEY  
  INSURANCE  
}

enum PriceLevel {  
  FREE  
  LOW  
  MEDIUM  
  HIGH  
}

enum TimeBlock {  
  MORNING  
  AFTERNOON  
  EVENING  
}

/\* \=========================  
   Auth & Users  
\========================= \*/

model User {  
  id            String   @id @default(cuid())  
  email         String   @unique  
  passwordHash  String  
  role          UserRole @default(TOURIST)

  createdAt     DateTime @default(now())  
  updatedAt     DateTime @updatedAt

  profile       Profile?  
  reviews       Review\[\]  
  reviewReports ReviewReport\[\]  
  itineraries   Itinerary\[\]  
}

model Profile {  
  id          String      @id @default(cuid())  
  userId      String      @unique  
  user        User        @relation(fields: \[userId\], references: \[id\], onDelete: Cascade)

  country     String?     // e.g. "Germany"  
  travelStyle TravelStyle @default(SOLO)  
  budgetRange BudgetRange @default(MEDIUM)

  // Keep interests/constraints as simple arrays in MVP (fast).  
  // Later you can normalize to tables if needed.  
  interests   String\[\]    @default(\[\])  
  constraints String\[\]    @default(\[\])

  updatedAt   DateTime    @updatedAt  
  createdAt   DateTime    @default(now())  
}

/\* \=========================  
   Content Core  
\========================= \*/

model Region {  
  id          String   @id @default(cuid())  
  slug        String   @unique // e.g. "galle"  
  name        String   // e.g. "Galle"  
  description String?

  status      PublishStatus @default(PUBLISHED)

  createdAt   DateTime @default(now())  
  updatedAt   DateTime @updatedAt

  pois        POI\[\]  
  tips        Tip\[\]  
  foods       FoodItem\[\]  
  events      Event\[\]  
  listings    Listing\[\]  
}

model Category {  
  id        String   @id @default(cuid())  
  slug      String   @unique // e.g. "heritage"  
  name      String  
  createdAt DateTime @default(now())

  pois      POI\[\]  
}

model Tag {  
  id        String   @id @default(cuid())  
  slug      String   @unique // e.g. "beach"  
  name      String  
  createdAt DateTime @default(now())

  poiTags   POITag\[\]  
  foodTags  FoodTag\[\]  
}

model POI {  
  id          String   @id @default(cuid())  
  regionId    String  
  categoryId  String

  region      Region   @relation(fields: \[regionId\], references: \[id\], onDelete: Restrict)  
  category    Category @relation(fields: \[categoryId\], references: \[id\], onDelete: Restrict)

  title       String  
  shortDesc   String?  
  description String

  lat         Float?  
  lng         Float?

  bestTime    String?      // MVP: free text; later: structured  
  durationMin Int?         // e.g. 90  
  equipment   String\[\]     @default(\[\])  
  warnings    String\[\]     @default(\[\])

  priceLevel  PriceLevel   @default(LOW)  
  status      PublishStatus @default(PUBLISHED)

  // Simple image urls in MVP  
  images      String\[\]     @default(\[\])

  createdAt   DateTime @default(now())  
  updatedAt   DateTime @updatedAt

  tags        POITag\[\]  
  itineraryItems ItineraryItem\[\]

  @@index(\[regionId, categoryId\])  
  @@index(\[regionId\])  
}

model POITag {  
  poiId String  
  tagId String

  poi   POI @relation(fields: \[poiId\], references: \[id\], onDelete: Cascade)  
  tag   Tag @relation(fields: \[tagId\], references: \[id\], onDelete: Cascade)

  @@id(\[poiId, tagId\])  
  @@index(\[tagId, poiId\])  
}

model Tip {  
  id        String   @id @default(cuid())  
  regionId  String  
  region    Region   @relation(fields: \[regionId\], references: \[id\], onDelete: Cascade)

  type      TipType  
  title     String?  
  content   String

  status    PublishStatus @default(PUBLISHED)  
  createdAt DateTime @default(now())  
  updatedAt DateTime @updatedAt

  @@index(\[regionId, type\])  
}

model FoodItem {  
  id          String   @id @default(cuid())  
  regionId    String  
  region      Region   @relation(fields: \[regionId\], references: \[id\], onDelete: Cascade)

  name        String  
  description String?  
  images      String\[\] @default(\[\])

  status      PublishStatus @default(PUBLISHED)  
  createdAt   DateTime @default(now())  
  updatedAt   DateTime @updatedAt

  tags        FoodTag\[\]

  @@index(\[regionId\])  
}

model FoodTag {  
  foodId String  
  tagId  String

  food   FoodItem @relation(fields: \[foodId\], references: \[id\], onDelete: Cascade)  
  tag    Tag      @relation(fields: \[tagId\], references: \[id\], onDelete: Cascade)

  @@id(\[foodId, tagId\])  
  @@index(\[tagId, foodId\])  
}

model Event {  
  id          String   @id @default(cuid())  
  regionId    String  
  region      Region   @relation(fields: \[regionId\], references: \[id\], onDelete: Cascade)

  name        String  
  description String?  
  startDate   DateTime?  
  endDate     DateTime?

  location    String?  
  status      PublishStatus @default(PUBLISHED)

  createdAt   DateTime @default(now())  
  updatedAt   DateTime @updatedAt

  @@index(\[regionId\])  
  @@index(\[startDate\])  
}

model Listing {  
  id           String   @id @default(cuid())  
  regionId     String  
  region       Region   @relation(fields: \[regionId\], references: \[id\], onDelete: Cascade)

  type         ListingType  
  name         String  
  description  String?

  phone        String?  
  email        String?  
  website      String?  
  address      String?

  pricingRange String?  // "LKR 8,000–15,000/night" etc.  
  images       String\[\] @default(\[\])

  status       PublishStatus @default(PUBLISHED)

  createdAt    DateTime @default(now())  
  updatedAt    DateTime @updatedAt

  @@index(\[regionId, type\])  
}

/\* \=========================  
   Reviews & Reporting  
\========================= \*/

model Review {  
  id          String @id @default(cuid())  
  userId      String  
  user        User   @relation(fields: \[userId\], references: \[id\], onDelete: Cascade)

  targetType  ReviewTargetType  
  targetId    String

  rating      Int    // enforce 1..5 at app layer  
  text        String?

  status      ReviewStatus @default(VISIBLE)  
  createdAt   DateTime @default(now())  
  updatedAt   DateTime @updatedAt

  reports     ReviewReport\[\]

  @@index(\[targetType, targetId, createdAt\])  
  @@index(\[userId, createdAt\])  
}

model ReviewReport {  
  id        String @id @default(cuid())  
  reviewId  String  
  userId    String

  review    Review @relation(fields: \[reviewId\], references: \[id\], onDelete: Cascade)  
  user      User   @relation(fields: \[userId\], references: \[id\], onDelete: Cascade)

  reason    String  
  createdAt DateTime @default(now())

  @@unique(\[reviewId, userId\]) // one report per user per review  
  @@index(\[reviewId\])  
}

/\* \=========================  
   Itineraries  
\========================= \*/

model Itinerary {  
  id          String   @id @default(cuid())  
  userId      String  
  regionId    String

  user        User     @relation(fields: \[userId\], references: \[id\], onDelete: Cascade)  
  region      Region   @relation(fields: \[regionId\], references: \[id\], onDelete: Restrict)

  // Use either startDate+daysCount OR date range.  
  startDate   DateTime?  
  daysCount   Int

  // Snapshot of preferences used to generate the plan (very useful for debugging and future ML)  
  preferencesSnapshot Json

  createdAt   DateTime @default(now())  
  updatedAt   DateTime @updatedAt

  items       ItineraryItem\[\]

  @@index(\[userId, createdAt\])  
  @@index(\[regionId\])  
}

model ItineraryItem {  
  id          String   @id @default(cuid())  
  itineraryId String  
  itinerary   Itinerary @relation(fields: \[itineraryId\], references: \[id\], onDelete: Cascade)

  dayNumber   Int  
  timeBlock   TimeBlock

  poiId       String?  
  poi         POI?     @relation(fields: \[poiId\], references: \[id\], onDelete: SetNull)

  notes       String?  // “Carry sunscreen”, “Best at sunset”, etc.

  sortOrder   Int      @default(0) // allows ordering within same timeBlock

  @@index(\[itineraryId, dayNumber\])  
  @@index(\[poiId\])  
}  
---

# **3\) Practical notes (important decisions)**

### **A) Why** 

### **Review.targetType \+ targetId**

###  **instead of relations?**

Prisma doesn’t support a clean “polymorphic foreign key”. This approach is **simple and common** for MVP.

In your service layer, you validate:

* if targetType \= POI, ensure targetId exists in POI  
* if targetType \= LISTING, ensure it exists in Listing

Later, if you want strict FK integrity, you can split:

* PoiReview and ListingReview tables.

### **B) Why arrays for interests/constraints/equipment/warnings?**

For MVP: fastest.

Later, if you need advanced analytics, you normalize into join tables.

### **C) Indexes you already have**

* POI browsing by region/category  
* Reviews fast lookup by target  
* Listings filtered by type/region  
* Itinerary retrieval by user

---

