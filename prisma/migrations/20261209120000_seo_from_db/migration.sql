-- Step 9 (Phase C SEO): optional Google Business Profile link (JSON-LD sameAs),
-- and an edit time on opening hours so the sitemap's lastModified sees hour changes.
ALTER TABLE "BusinessSettings" ADD COLUMN "googleBusinessUrl" TEXT;

ALTER TABLE "OpeningHours" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
