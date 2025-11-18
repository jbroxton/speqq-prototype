-- AlterTable
ALTER TABLE "Requirement" ALTER COLUMN "requirement_id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "RequirementTable" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "RequirementTableRow" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMP(3),
ALTER COLUMN "updated_at" DROP DEFAULT,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMP(3);

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "user_id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Workspace" ALTER COLUMN "workspace_id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "workspace_memberships" ALTER COLUMN "membership_id" DROP DEFAULT,
ALTER COLUMN "updated_at" DROP DEFAULT;
