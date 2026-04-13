-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('TOURIST', 'MODERATOR', 'ADMIN', 'SUPERADMIN');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "GuideApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "GuideRequestType" AS ENUM ('PROFILE_UPDATE', 'UNSIGN', 'SUPPORT');

-- CreateEnum
CREATE TYPE "GuideRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "ListingType" AS ENUM ('HOTEL', 'GUIDE', 'RENTAL');

-- CreateEnum
CREATE TYPE "ReviewTargetType" AS ENUM ('POI', 'LISTING');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('VISIBLE', 'HIDDEN', 'PENDING');

-- CreateEnum
CREATE TYPE "BudgetRange" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "TravelStyle" AS ENUM ('SOLO', 'COUPLE', 'FAMILY', 'GROUP', 'BACKPACKER', 'LUXURY');

-- CreateEnum
CREATE TYPE "TravelPace" AS ENUM ('RELAXED', 'MODERATE', 'ACTIVE');

-- CreateEnum
CREATE TYPE "TipType" AS ENUM ('ARRIVAL', 'SAFETY', 'SCAM', 'ETIQUETTE', 'TRANSPORT', 'MONEY', 'INSURANCE');

-- CreateEnum
CREATE TYPE "OAuthProvider" AS ENUM ('GOOGLE', 'FACEBOOK');

-- CreateEnum
CREATE TYPE "PriceLevel" AS ENUM ('FREE', 'LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "SpiceLevel" AS ENUM ('NONE', 'MILD', 'MEDIUM', 'MEDIUM_HOT', 'HOT', 'VARIES');

-- CreateEnum
CREATE TYPE "DiscoverCategory" AS ENUM ('CULTURE', 'CUISINE', 'EXPERIENCE', 'EVENT', 'HERITAGE', 'NATURE', 'BEACH');

-- CreateEnum
CREATE TYPE "TimeBlock" AS ENUM ('MORNING', 'AFTERNOON', 'EVENING');

-- CreateEnum
CREATE TYPE "DiscoverContentCategory" AS ENUM ('CULTURE', 'CUISINE', 'EXPERIENCE', 'EVENT');

-- CreateEnum
CREATE TYPE "DiscoverRecommendationKind" AS ENUM ('WHERE_TO_TRY', 'WHERE_TO_STAY', 'RELATED_PLACE');

-- CreateEnum
CREATE TYPE "DiscoverRecommendationType" AS ENUM ('HOTEL', 'GUESTHOUSE', 'HOSTEL', 'RESTAURANT', 'CAFE', 'FOOD_STALL', 'VENUE', 'LANDMARK', 'MUSEUM', 'OTHER');

-- CreateEnum
CREATE TYPE "DiscoverTransportMode" AS ENUM ('PICKME', 'UBER', 'LOCAL_BUS', 'TRAIN');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'TOURIST',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OAuthAccount" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "provider" "OAuthProvider" NOT NULL,
    "providerId" TEXT NOT NULL,
    "email" TEXT,
    "name" TEXT,
    "avatarUrl" TEXT,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OAuthAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fullName" TEXT,
    "country" TEXT,
    "travelStyle" "TravelStyle" NOT NULL DEFAULT 'SOLO',
    "budgetRange" "BudgetRange" NOT NULL DEFAULT 'MEDIUM',
    "interests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "constraints" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Region" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "POI" (
    "id" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "shortDesc" TEXT,
    "shortDescription" TEXT,
    "longDescription" TEXT,
    "description" TEXT NOT NULL,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "primaryImage" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "location" TEXT,
    "district" TEXT,
    "bestTime" TEXT,
    "durationMin" INTEGER,
    "duration" TEXT,
    "priceLevel" "PriceLevel" NOT NULL DEFAULT 'LOW',
    "price" TEXT,
    "discoverCategory" "DiscoverCategory",
    "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tips" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "equipment" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "warnings" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "challenges" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "rating" DOUBLE PRECISION,
    "highlighted" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "spiceLevel" "SpiceLevel",
    "eventMonth" TEXT,
    "eventDate" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "scams" TEXT,
    "transportNotes" TEXT,
    "transportOptions" JSONB,
    "gettingThere" TEXT,
    "stayRecommendations" JSONB,
    "importantPlaces" JSONB,
    "safety" TEXT,
    "hotels" JSONB,
    "restaurants" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "POI_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "POITag" (
    "poiId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "POITag_pkey" PRIMARY KEY ("poiId","tagId")
);

-- CreateTable
CREATE TABLE "NearbyService" (
    "id" TEXT NOT NULL,
    "poiId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "distance" TEXT,
    "address" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NearbyService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tip" (
    "id" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "type" "TipType" NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FoodItem" (
    "id" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FoodItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FoodTag" (
    "foodId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "FoodTag_pkey" PRIMARY KEY ("foodId","tagId")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiscoverItem" (
    "id" TEXT NOT NULL,
    "regionId" TEXT,
    "slug" TEXT NOT NULL,
    "category" "DiscoverCategory" NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "image" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "longDescription" TEXT NOT NULL,
    "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tips" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "location" TEXT,
    "bestTime" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "spiceLevel" TEXT,
    "regionLabel" TEXT,
    "dateLabel" TEXT,
    "monthLabel" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "district" TEXT,
    "price" TEXT,
    "rating" DOUBLE PRECISION,
    "duration" TEXT,
    "highlighted" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiscoverItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Listing" (
    "id" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "type" "ListingType" NOT NULL,
    "name" TEXT NOT NULL,
    "image" TEXT,
    "languages" TEXT[],
    "specialization" TEXT,
    "specializationAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "workingAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "islandWide" BOOLEAN NOT NULL DEFAULT false,
    "experience" TEXT,
    "experienceStartYear" INTEGER,
    "rating" DOUBLE PRECISION,
    "email" TEXT,
    "phone" TEXT,
    "whatsapp" TEXT,
    "contactPreference" TEXT,
    "contact" TEXT,
    "bio" TEXT,
    "pricingAmount" INTEGER,
    "pricingCurrency" TEXT DEFAULT 'USD',
    "pricingUnit" TEXT DEFAULT 'day',
    "pricingRange" TEXT,
    "description" TEXT NOT NULL,
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Listing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuideApplication" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "whatsapp" TEXT,
    "languages" TEXT[],
    "certifications" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "specializationAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "workingAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "islandWide" BOOLEAN NOT NULL DEFAULT false,
    "coverageArea" TEXT[],
    "experienceStartYear" INTEGER,
    "profileImage" TEXT,
    "preferredContact" TEXT,
    "pricingAmount" INTEGER NOT NULL,
    "pricingCurrency" TEXT NOT NULL DEFAULT 'USD',
    "pricingUnit" TEXT NOT NULL DEFAULT 'day',
    "pricingInfo" TEXT,
    "bio" TEXT,
    "status" "GuideApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "adminNotes" TEXT,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuideApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuideManagementRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "guideId" TEXT,
    "type" "GuideRequestType" NOT NULL,
    "status" "GuideRequestStatus" NOT NULL DEFAULT 'PENDING',
    "subject" TEXT NOT NULL,
    "reason" TEXT,
    "message" TEXT,
    "payload" JSONB,
    "adminNotes" TEXT,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuideManagementRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserVisit" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "path" TEXT NOT NULL,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserVisit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "targetType" "ReviewTargetType" NOT NULL,
    "targetId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'VISIBLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewReport" (
    "id" TEXT NOT NULL,
    "reviewId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Itinerary" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "regionId" TEXT,
    "title" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "daysCount" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PLANNING',
    "travelers" INTEGER NOT NULL DEFAULT 2,
    "travelPace" "TravelPace" NOT NULL DEFAULT 'MODERATE',
    "startTime" TEXT,
    "budget" "BudgetRange" NOT NULL DEFAULT 'MEDIUM',
    "guideId" TEXT,
    "preferencesSnapshot" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Itinerary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItineraryItem" (
    "id" TEXT NOT NULL,
    "itineraryId" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL DEFAULT 0,
    "timeBlock" "TimeBlock" NOT NULL DEFAULT 'MORNING',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "poiId" TEXT,
    "notes" TEXT,
    "snapshotTitle" TEXT,
    "snapshotImageUrl" TEXT,
    "snapshotLocation" TEXT,
    "snapshotCategory" TEXT,
    "snapshotLat" DOUBLE PRECISION,
    "snapshotLng" DOUBLE PRECISION,

    CONSTRAINT "ItineraryItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiscoverContent" (
    "id" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT NOT NULL,
    "shortDescription" TEXT,
    "longDescription" TEXT,
    "primaryImage" TEXT,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "location" TEXT,
    "district" TEXT,
    "category" "DiscoverContentCategory" NOT NULL,
    "bestTime" TEXT,
    "duration" TEXT,
    "price" TEXT,
    "priceLevel" "PriceLevel" NOT NULL DEFAULT 'LOW',
    "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tips" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "warnings" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "rating" DOUBLE PRECISION,
    "highlighted" BOOLEAN NOT NULL DEFAULT false,
    "status" "PublishStatus" NOT NULL DEFAULT 'PUBLISHED',
    "spiceLevel" "SpiceLevel",
    "eventMonth" TEXT,
    "eventDate" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "transportModes" "DiscoverTransportMode"[] DEFAULT ARRAY[]::"DiscoverTransportMode"[],
    "transportTips" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "gettingThere" TEXT,
    "safety" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiscoverContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiscoverContentTag" (
    "discoverContentId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "DiscoverContentTag_pkey" PRIMARY KEY ("discoverContentId","tagId")
);

-- CreateTable
CREATE TABLE "DiscoverRecommendation" (
    "id" TEXT NOT NULL,
    "discoverContentId" TEXT NOT NULL,
    "kind" "DiscoverRecommendationKind" NOT NULL,
    "type" "DiscoverRecommendationType" NOT NULL DEFAULT 'OTHER',
    "name" TEXT NOT NULL,
    "priceLevel" "PriceLevel",
    "distance" TEXT,
    "notes" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "location" TEXT,
    "district" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiscoverRecommendation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiscoverNearbyPlace" (
    "id" TEXT NOT NULL,
    "discoverContentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "distance" TEXT,
    "description" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiscoverNearbyPlace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmergencyContact" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmergencyContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KeyLocation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "address" TEXT,
    "phone" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KeyLocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PhraseSet" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PhraseSet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Phrase" (
    "id" TEXT NOT NULL,
    "english" TEXT NOT NULL,
    "sinhala" TEXT NOT NULL,
    "pronunciation" TEXT,
    "phraseSetId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Phrase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "OAuthAccount_userId_idx" ON "OAuthAccount"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "OAuthAccount_provider_providerId_key" ON "OAuthAccount"("provider", "providerId");

-- CreateIndex
CREATE UNIQUE INDEX "Profile_userId_key" ON "Profile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Region_slug_key" ON "Region"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Tag_slug_key" ON "Tag"("slug");

-- CreateIndex
CREATE INDEX "POI_regionId_categoryId_idx" ON "POI"("regionId", "categoryId");

-- CreateIndex
CREATE INDEX "POI_regionId_idx" ON "POI"("regionId");

-- CreateIndex
CREATE INDEX "POI_regionId_status_createdAt_idx" ON "POI"("regionId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "POI_status_title_idx" ON "POI"("status", "title");

-- CreateIndex
CREATE INDEX "POI_status_highlighted_idx" ON "POI"("status", "highlighted");

-- CreateIndex
CREATE INDEX "POI_discoverCategory_status_idx" ON "POI"("discoverCategory", "status");

-- CreateIndex
CREATE INDEX "NearbyService_poiId_idx" ON "NearbyService"("poiId");

-- CreateIndex
CREATE INDEX "Tip_regionId_status_type_idx" ON "Tip"("regionId", "status", "type");

-- CreateIndex
CREATE INDEX "FoodItem_regionId_status_idx" ON "FoodItem"("regionId", "status");

-- CreateIndex
CREATE INDEX "Event_regionId_status_startDate_idx" ON "Event"("regionId", "status", "startDate");

-- CreateIndex
CREATE UNIQUE INDEX "DiscoverItem_slug_key" ON "DiscoverItem"("slug");

-- CreateIndex
CREATE INDEX "DiscoverItem_status_category_highlighted_idx" ON "DiscoverItem"("status", "category", "highlighted");

-- CreateIndex
CREATE INDEX "DiscoverItem_category_createdAt_idx" ON "DiscoverItem"("category", "createdAt");

-- CreateIndex
CREATE INDEX "DiscoverItem_regionId_status_idx" ON "DiscoverItem"("regionId", "status");

-- CreateIndex
CREATE INDEX "Listing_regionId_status_type_idx" ON "Listing"("regionId", "status", "type");

-- CreateIndex
CREATE INDEX "GuideApplication_status_createdAt_idx" ON "GuideApplication"("status", "createdAt");

-- CreateIndex
CREATE INDEX "GuideApplication_email_idx" ON "GuideApplication"("email");

-- CreateIndex
CREATE INDEX "GuideApplication_userId_idx" ON "GuideApplication"("userId");

-- CreateIndex
CREATE INDEX "GuideManagementRequest_userId_status_createdAt_idx" ON "GuideManagementRequest"("userId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "GuideManagementRequest_guideId_status_createdAt_idx" ON "GuideManagementRequest"("guideId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "GuideManagementRequest_type_status_createdAt_idx" ON "GuideManagementRequest"("type", "status", "createdAt");

-- CreateIndex
CREATE INDEX "UserVisit_createdAt_idx" ON "UserVisit"("createdAt");

-- CreateIndex
CREATE INDEX "UserVisit_path_idx" ON "UserVisit"("path");

-- CreateIndex
CREATE INDEX "UserVisit_userId_idx" ON "UserVisit"("userId");

-- CreateIndex
CREATE INDEX "Review_targetType_targetId_idx" ON "Review"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "ReviewReport_reviewId_idx" ON "ReviewReport"("reviewId");

-- CreateIndex
CREATE INDEX "Itinerary_guideId_idx" ON "Itinerary"("guideId");

-- CreateIndex
CREATE INDEX "ItineraryItem_itineraryId_dayNumber_idx" ON "ItineraryItem"("itineraryId", "dayNumber");

-- CreateIndex
CREATE INDEX "RefreshToken_userId_expiresAt_idx" ON "RefreshToken"("userId", "expiresAt");

-- CreateIndex
CREATE INDEX "DiscoverContent_regionId_category_status_idx" ON "DiscoverContent"("regionId", "category", "status");

-- CreateIndex
CREATE INDEX "DiscoverContent_category_status_idx" ON "DiscoverContent"("category", "status");

-- CreateIndex
CREATE INDEX "DiscoverContent_status_highlighted_idx" ON "DiscoverContent"("status", "highlighted");

-- CreateIndex
CREATE INDEX "DiscoverRecommendation_discoverContentId_kind_sortOrder_idx" ON "DiscoverRecommendation"("discoverContentId", "kind", "sortOrder");

-- CreateIndex
CREATE INDEX "DiscoverNearbyPlace_discoverContentId_sortOrder_idx" ON "DiscoverNearbyPlace"("discoverContentId", "sortOrder");

-- CreateIndex
CREATE INDEX "Phrase_phraseSetId_idx" ON "Phrase"("phraseSetId");

-- AddForeignKey
ALTER TABLE "OAuthAccount" ADD CONSTRAINT "OAuthAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "POI" ADD CONSTRAINT "POI_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "POI" ADD CONSTRAINT "POI_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "POITag" ADD CONSTRAINT "POITag_poiId_fkey" FOREIGN KEY ("poiId") REFERENCES "POI"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "POITag" ADD CONSTRAINT "POITag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NearbyService" ADD CONSTRAINT "NearbyService_poiId_fkey" FOREIGN KEY ("poiId") REFERENCES "POI"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tip" ADD CONSTRAINT "Tip_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FoodItem" ADD CONSTRAINT "FoodItem_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FoodTag" ADD CONSTRAINT "FoodTag_foodId_fkey" FOREIGN KEY ("foodId") REFERENCES "FoodItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FoodTag" ADD CONSTRAINT "FoodTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscoverItem" ADD CONSTRAINT "DiscoverItem_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuideApplication" ADD CONSTRAINT "GuideApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuideManagementRequest" ADD CONSTRAINT "GuideManagementRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuideManagementRequest" ADD CONSTRAINT "GuideManagementRequest_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Listing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserVisit" ADD CONSTRAINT "UserVisit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewReport" ADD CONSTRAINT "ReviewReport_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Review"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewReport" ADD CONSTRAINT "ReviewReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Itinerary" ADD CONSTRAINT "Itinerary_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Itinerary" ADD CONSTRAINT "Itinerary_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Itinerary" ADD CONSTRAINT "Itinerary_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Listing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItineraryItem" ADD CONSTRAINT "ItineraryItem_itineraryId_fkey" FOREIGN KEY ("itineraryId") REFERENCES "Itinerary"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItineraryItem" ADD CONSTRAINT "ItineraryItem_poiId_fkey" FOREIGN KEY ("poiId") REFERENCES "POI"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscoverContent" ADD CONSTRAINT "DiscoverContent_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscoverContentTag" ADD CONSTRAINT "DiscoverContentTag_discoverContentId_fkey" FOREIGN KEY ("discoverContentId") REFERENCES "DiscoverContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscoverContentTag" ADD CONSTRAINT "DiscoverContentTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscoverRecommendation" ADD CONSTRAINT "DiscoverRecommendation_discoverContentId_fkey" FOREIGN KEY ("discoverContentId") REFERENCES "DiscoverContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiscoverNearbyPlace" ADD CONSTRAINT "DiscoverNearbyPlace_discoverContentId_fkey" FOREIGN KEY ("discoverContentId") REFERENCES "DiscoverContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Phrase" ADD CONSTRAINT "Phrase_phraseSetId_fkey" FOREIGN KEY ("phraseSetId") REFERENCES "PhraseSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
