-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "devtoId" INTEGER;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "devtoUserId" INTEGER,
ALTER COLUMN "email" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Post_devtoId_key" ON "Post"("devtoId");

-- CreateIndex
CREATE UNIQUE INDEX "User_devtoUserId_key" ON "User"("devtoUserId");

