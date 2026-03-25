-- CreateEnum
CREATE TYPE "GuideRequestType" AS ENUM ('PROFILE_UPDATE', 'UNSIGN', 'SUPPORT');

-- CreateEnum
CREATE TYPE "GuideRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'RESOLVED');

-- AlterTable
ALTER TABLE "GuideApplication"
ADD COLUMN "whatsapp" TEXT,
ADD COLUMN "specializationAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "workingAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "islandWide" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "experienceStartYear" INTEGER,
ADD COLUMN "profileImage" TEXT,
ADD COLUMN "preferredContact" TEXT,
ADD COLUMN "pricingAmount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "pricingCurrency" TEXT NOT NULL DEFAULT 'USD',
ADD COLUMN "pricingUnit" TEXT NOT NULL DEFAULT 'day';

-- AlterTable
ALTER TABLE "Listing"
ADD COLUMN "specializationAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "workingAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "islandWide" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "experienceStartYear" INTEGER,
ADD COLUMN "email" TEXT,
ADD COLUMN "phone" TEXT,
ADD COLUMN "whatsapp" TEXT,
ADD COLUMN "contactPreference" TEXT,
ADD COLUMN "bio" TEXT,
ADD COLUMN "pricingAmount" INTEGER,
ADD COLUMN "pricingCurrency" TEXT DEFAULT 'USD',
ADD COLUMN "pricingUnit" TEXT DEFAULT 'day';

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

-- CreateIndex
CREATE INDEX "GuideManagementRequest_userId_status_createdAt_idx" ON "GuideManagementRequest"("userId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "GuideManagementRequest_guideId_status_createdAt_idx" ON "GuideManagementRequest"("guideId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "GuideManagementRequest_type_status_createdAt_idx" ON "GuideManagementRequest"("type", "status", "createdAt");

-- AddForeignKey
ALTER TABLE "GuideManagementRequest" ADD CONSTRAINT "GuideManagementRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuideManagementRequest" ADD CONSTRAINT "GuideManagementRequest_guideId_fkey" FOREIGN KEY ("guideId") REFERENCES "Listing"("id") ON DELETE SET NULL ON UPDATE CASCADE;
