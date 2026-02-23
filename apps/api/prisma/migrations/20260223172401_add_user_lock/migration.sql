-- AlterTable
ALTER TABLE "User" ADD COLUMN     "failedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lockedAt" TIMESTAMP(3),
ADD COLUMN     "unlockCode" TEXT,
ADD COLUMN     "unlockCodeExpiresAt" TIMESTAMP(3);
