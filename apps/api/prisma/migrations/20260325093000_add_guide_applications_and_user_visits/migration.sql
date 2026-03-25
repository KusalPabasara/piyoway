-- CreateEnum
CREATE TYPE "GuideApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "GuideApplication" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "languages" TEXT[],
    "certifications" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "coverageArea" TEXT[],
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
CREATE TABLE "UserVisit" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "path" TEXT NOT NULL,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserVisit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GuideApplication_status_createdAt_idx" ON "GuideApplication"("status", "createdAt");

-- CreateIndex
CREATE INDEX "GuideApplication_email_idx" ON "GuideApplication"("email");

-- CreateIndex
CREATE INDEX "GuideApplication_userId_idx" ON "GuideApplication"("userId");

-- CreateIndex
CREATE INDEX "UserVisit_createdAt_idx" ON "UserVisit"("createdAt");

-- CreateIndex
CREATE INDEX "UserVisit_path_idx" ON "UserVisit"("path");

-- CreateIndex
CREATE INDEX "UserVisit_userId_idx" ON "UserVisit"("userId");

-- AddForeignKey
ALTER TABLE "GuideApplication" ADD CONSTRAINT "GuideApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserVisit" ADD CONSTRAINT "UserVisit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
