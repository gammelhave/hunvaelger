-- CreateEnum
CREATE TYPE "SexualOrientation" AS ENUM ('HETERO', 'BI', 'LESBIAN');

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "sexualOrientation" "SexualOrientation",
ADD COLUMN     "showOrientation" BOOLEAN NOT NULL DEFAULT true;
