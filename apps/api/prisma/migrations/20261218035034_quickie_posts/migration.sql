-- CreateEnum
CREATE TYPE "PostType" AS ENUM ('full_post', 'status');

-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "typeOf" "PostType" NOT NULL DEFAULT 'full_post';
