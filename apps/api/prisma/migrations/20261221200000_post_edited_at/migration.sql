-- 22: when the author last edited a published post (Forem articles.edited_at)
ALTER TABLE "Post" ADD COLUMN "editedAt" TIMESTAMP(3);
