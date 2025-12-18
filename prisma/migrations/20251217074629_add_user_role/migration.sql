-- DropForeignKey
ALTER TABLE "Image" DROP CONSTRAINT "Image_profileId_fkey";

-- AddForeignKey
ALTER TABLE "Image" ADD CONSTRAINT "Image_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
