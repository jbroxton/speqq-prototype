-- CreateEnum
CREATE TYPE "RequirementStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'APPROVED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('PRODUCT_MANAGER', 'DESIGNER', 'ENGINEER', 'STAKEHOLDER');

-- CreateTable
CREATE TABLE "Requirement" (
    "requirement_id" TEXT NOT NULL,
    "requirement_title" TEXT NOT NULL DEFAULT 'Untitled requirement',
    "requirement_summary" TEXT,
    "requirement_body" TEXT,
    "requirement_status" "RequirementStatus" NOT NULL DEFAULT 'DRAFT',
    "owner_user_id" TEXT,
    "requirement_created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "requirement_updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Requirement_pkey" PRIMARY KEY ("requirement_id")
);

-- CreateTable
CREATE TABLE "User" (
    "user_id" TEXT NOT NULL,
    "user_first_name" TEXT NOT NULL,
    "user_last_name" TEXT NOT NULL,
    "user_email" TEXT NOT NULL,
    "user_avatar_url" TEXT,
    "user_primary_role" "UserRole" NOT NULL DEFAULT 'PRODUCT_MANAGER',
    "user_created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "Workspace" (
    "workspace_id" TEXT NOT NULL,
    "workspace_name" TEXT NOT NULL,
    "workspace_description" TEXT,
    "workspace_created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "workspace_updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workspace_pkey" PRIMARY KEY ("workspace_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_user_email_key" ON "User"("user_email");

-- AddForeignKey
ALTER TABLE "Requirement" ADD CONSTRAINT "Requirement_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
