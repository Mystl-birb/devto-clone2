-- 19: the fields of the settings page (Forem profiles.summary / location / website_url, users_settings.display_email_on_profile)
ALTER TABLE "User" ADD COLUMN "bio" TEXT,
ADD COLUMN "location" TEXT,
ADD COLUMN "websiteUrl" TEXT,
ADD COLUMN "displayEmail" BOOLEAN NOT NULL DEFAULT false;
