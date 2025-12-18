/*
  Warnings:

  - You are about to drop the column `isActive` on the `Profile` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "ProfileStatus" AS ENUM ('DRAFT', 'READY', 'HIDDEN');

-- AlterTable
ALTER TABLE "Profile" DROP COLUMN "isActive",
ADD COLUMN     "status" "ProfileStatus" NOT NULL DEFAULT 'DRAFT';
