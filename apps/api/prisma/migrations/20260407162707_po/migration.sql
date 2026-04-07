/*
  Warnings:

  - You are about to drop the column `gettingThere` on the `DiscoverItem` table. All the data in the column will be lost.
  - You are about to drop the column `nearbyPlaces` on the `DiscoverItem` table. All the data in the column will be lost.
  - You are about to drop the column `recommendations` on the `DiscoverItem` table. All the data in the column will be lost.
  - You are about to drop the column `safety` on the `DiscoverItem` table. All the data in the column will be lost.
  - You are about to drop the column `transportModes` on the `DiscoverItem` table. All the data in the column will be lost.
  - You are about to drop the column `transportTips` on the `DiscoverItem` table. All the data in the column will be lost.
  - You are about to drop the column `warnings` on the `DiscoverItem` table. All the data in the column will be lost.
  - You are about to drop the `AuditLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `LoginAttempt` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterTable
ALTER TABLE "DiscoverItem" DROP COLUMN "gettingThere",
DROP COLUMN "nearbyPlaces",
DROP COLUMN "recommendations",
DROP COLUMN "safety",
DROP COLUMN "transportModes",
DROP COLUMN "transportTips",
DROP COLUMN "warnings";

-- AlterTable
ALTER TABLE "GuideApplication" ALTER COLUMN "pricingAmount" DROP DEFAULT;

-- DropTable
DROP TABLE "AuditLog";

-- DropTable
DROP TABLE "LoginAttempt";

-- DropEnum
DROP TYPE "AuditAction";
