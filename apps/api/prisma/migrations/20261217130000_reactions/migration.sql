-- CreateEnum
CREATE TYPE "ReactionCategory" AS ENUM ('like', 'unicorn', 'exploding_head', 'raised_hands', 'fire', 'readinglist');

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "devtoReactions" JSONB;

-- CreateTable
CREATE TABLE "Reaction" (
    "id" TEXT NOT NULL,
    "category" "ReactionCategory" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "postId" TEXT NOT NULL,

    CONSTRAINT "Reaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Reaction_postId_idx" ON "Reaction"("postId");

-- CreateIndex
CREATE UNIQUE INDEX "Reaction_userId_postId_category_key" ON "Reaction"("userId", "postId", "category");

-- AddForeignKey
ALTER TABLE "Reaction" ADD CONSTRAINT "Reaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reaction" ADD CONSTRAINT "Reaction_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;
