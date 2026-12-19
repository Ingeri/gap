CREATE TYPE "Role_new" AS ENUM ('USER', 'ARTIST', 'ADMIN');
ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User"
  ALTER COLUMN "role" TYPE "Role_new"
  USING (CASE WHEN "role"::text = 'EDITOR' THEN 'ARTIST' ELSE "role"::text END)::"Role_new";
DROP TYPE "Role";
ALTER TYPE "Role_new" RENAME TO "Role";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'USER';

ALTER TABLE "User"
  ADD COLUMN "bio" TEXT,
  ADD COLUMN "avatarUrl" TEXT,
  ADD COLUMN "avatarPublicId" TEXT,
  ADD COLUMN "avatarProvider" "MediaProvider" NOT NULL DEFAULT 'LOCAL',
  ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "lastLoginAt" TIMESTAMP(3);

ALTER TABLE "Artwork"
  ADD COLUMN "startingBid" DECIMAL(12,2),
  ADD COLUMN "reservePrice" DECIMAL(12,2),
  ADD COLUMN "isAuctionEnabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Artwork" ALTER COLUMN "price" TYPE DECIMAL(12,2);
ALTER TABLE "Bid" ALTER COLUMN "amount" TYPE DECIMAL(12,2);

CREATE TYPE "NotificationType" AS ENUM ('BID_OUTBID', 'BID_WINNING', 'BID_RECEIVED', 'INQUIRY_REPLY', 'ARTWORK_STATUS', 'SYSTEM');
CREATE TABLE "SavedArtwork" (
  "userId" TEXT NOT NULL,
  "artworkId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SavedArtwork_pkey" PRIMARY KEY ("userId","artworkId")
);
CREATE TABLE "Notification" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" "NotificationType" NOT NULL,
  "title" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "link" TEXT,
  "isRead" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "SavedArtwork" ADD CONSTRAINT "SavedArtwork_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SavedArtwork" ADD CONSTRAINT "SavedArtwork_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE UNIQUE INDEX "SavedArtwork_userId_artworkId_key" ON "SavedArtwork"("userId","artworkId");
CREATE INDEX "Notification_userId_isRead_createdAt_idx" ON "Notification"("userId","isRead","createdAt" DESC);
CREATE INDEX "Artwork_artistId_status_idx" ON "Artwork"("artistId","status");
CREATE INDEX "Artwork_createdAt_idx" ON "Artwork"("createdAt" DESC);
CREATE INDEX "Bid_bidderId_createdAt_idx" ON "Bid"("bidderId","createdAt" DESC);
CREATE INDEX "Bid_status_idx" ON "Bid"("status");
ALTER TABLE "ActivityLog" ADD COLUMN "ipAddress" TEXT;
CREATE INDEX "ActivityLog_entityType_entityId_idx" ON "ActivityLog"("entityType","entityId");
