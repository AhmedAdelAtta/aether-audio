-- CreateEnum
CREATE TYPE "AdministratorRole" AS ENUM ('SUPER_ADMIN', 'CATALOGUE_MANAGER', 'ORDER_MANAGER', 'VIEWER');

-- CreateTable
CREATE TABLE "administrators" (
    "id" UUID NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "firstName" VARCHAR(100) NOT NULL,
    "lastName" VARCHAR(100) NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "AdministratorRole" NOT NULL DEFAULT 'VIEWER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "passwordChangedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "administrators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "administrator_sessions" (
    "id" UUID NOT NULL,
    "administratorId" UUID NOT NULL,
    "tokenHash" CHAR(64) NOT NULL,
    "csrfTokenHash" CHAR(64) NOT NULL,
    "userAgent" TEXT,
    "ipAddress" VARCHAR(45),
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "administrator_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "administrators_email_key" ON "administrators"("email");

-- CreateIndex
CREATE INDEX "administrators_role_isActive_idx" ON "administrators"("role", "isActive");

-- CreateIndex
CREATE INDEX "administrators_createdAt_idx" ON "administrators"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "administrator_sessions_tokenHash_key" ON "administrator_sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "administrator_sessions_administratorId_revokedAt_idx" ON "administrator_sessions"("administratorId", "revokedAt");

-- CreateIndex
CREATE INDEX "administrator_sessions_expiresAt_idx" ON "administrator_sessions"("expiresAt");

-- AddForeignKey
ALTER TABLE "administrator_sessions" ADD CONSTRAINT "administrator_sessions_administratorId_fkey" FOREIGN KEY ("administratorId") REFERENCES "administrators"("id") ON DELETE CASCADE ON UPDATE CASCADE;


ALTER TABLE "administrators"
ADD CONSTRAINT "administrators_email_normalized"
CHECK ("email" = lower(btrim("email")));

ALTER TABLE "administrators"
ADD CONSTRAINT "administrators_email_not_empty"
CHECK (length(btrim("email")) > 0);

ALTER TABLE "administrators"
ADD CONSTRAINT "administrators_first_name_not_empty"
CHECK (length(btrim("firstName")) > 0);

ALTER TABLE "administrators"
ADD CONSTRAINT "administrators_last_name_not_empty"
CHECK (length(btrim("lastName")) > 0);

ALTER TABLE "administrator_sessions"
ADD CONSTRAINT "administrator_sessions_token_hash_format"
CHECK ("tokenHash" ~ '^[0-9a-f]{64}$');

ALTER TABLE "administrator_sessions"
ADD CONSTRAINT "administrator_sessions_csrf_hash_format"
CHECK ("csrfTokenHash" ~ '^[0-9a-f]{64}$');

ALTER TABLE "administrator_sessions"
ADD CONSTRAINT "administrator_sessions_valid_expiration"
CHECK ("expiresAt" > "createdAt");

ALTER TABLE "administrator_sessions"
ADD CONSTRAINT "administrator_sessions_valid_revocation"
CHECK ("revokedAt" IS NULL OR "revokedAt" >= "createdAt");