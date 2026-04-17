/*
  Warnings:

  - You are about to drop the column `sessionToken` on the `AdminOtpCode` table. All the data in the column will be lost.
  - You are about to drop the column `used` on the `AdminOtpCode` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "AdminOtpCode_sessionToken_idx";

-- DropIndex
DROP INDEX "AdminOtpCode_sessionToken_key";

-- AlterTable
ALTER TABLE "AdminOtpCode" DROP COLUMN "sessionToken",
DROP COLUMN "used",
ADD COLUMN     "usedAt" TIMESTAMP(3);
