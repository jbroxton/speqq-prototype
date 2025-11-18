-- Enable UUID helpers (safe to run multiple times)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- CreateEnum
CREATE TYPE "WorkspaceRole" AS ENUM ('WORKSPACE_OWNER', 'WORKSPACE_EDITOR', 'WORKSPACE_VIEWER');

-- AlterTable (Requirement / User / Workspace defaults + new columns)
ALTER TABLE "Requirement"
  ALTER COLUMN "requirement_id" SET DEFAULT uuid_generate_v4();

ALTER TABLE "User"
  ADD COLUMN     "user_username" TEXT,
  ADD COLUMN     "user_password_hash" TEXT,
  ALTER COLUMN   "user_id" SET DEFAULT uuid_generate_v4();

UPDATE "User"
SET "user_username" = lower(substring("user_first_name", 1, 1) || COALESCE("user_last_name", ''))
WHERE "user_username" IS NULL;

UPDATE "User"
SET "user_password_hash" = '$2b$10$NEIbjscUrxcekB2zyMmBEOQnXs/P64asvqih8qV0zHo2/A41/uwZ.'
WHERE "user_password_hash" IS NULL;

ALTER TABLE "User"
  ALTER COLUMN "user_username" SET NOT NULL,
  ALTER COLUMN "user_password_hash" SET NOT NULL;

CREATE UNIQUE INDEX "User_user_username_key" ON "User"("user_username");

ALTER TABLE "Workspace"
  ADD COLUMN     "owner_user_id" TEXT,
  ALTER COLUMN   "workspace_id" SET DEFAULT uuid_generate_v4();

ALTER TABLE "Workspace"
  ADD CONSTRAINT "Workspace_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable workspace_memberships
CREATE TABLE "workspace_memberships" (
    "membership_id" TEXT NOT NULL DEFAULT uuid_generate_v4(),
    "workspace_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" "WorkspaceRole" NOT NULL DEFAULT 'WORKSPACE_VIEWER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workspace_memberships_pkey" PRIMARY KEY ("membership_id")
);

-- CreateIndex + Foreign Keys
CREATE UNIQUE INDEX "workspace_membership_workspace_user_unique" ON "workspace_memberships"("workspace_id", "user_id");
CREATE INDEX "idx_workspace_membership_user_id" ON "workspace_memberships"("user_id");

ALTER TABLE "workspace_memberships"
  ADD CONSTRAINT "workspace_memberships_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "Workspace"("workspace_id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "workspace_memberships"
  ADD CONSTRAINT "workspace_memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
