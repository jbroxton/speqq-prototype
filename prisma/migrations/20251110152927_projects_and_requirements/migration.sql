-- CreateEnum
CREATE TYPE "RequirementPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- AlterTable
ALTER TABLE "Requirement" ADD COLUMN     "project_id" TEXT,
ADD COLUMN     "requirement_due_date" TIMESTAMP(3),
ADD COLUMN     "requirement_priority" "RequirementPriority" DEFAULT 'MEDIUM',
ADD COLUMN     "teamspace_tag" TEXT,
ADD COLUMN     "workspace_id" TEXT;

-- CreateTable
CREATE TABLE "projects" (
    "project_id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "teamspace_tag" TEXT,
    "project_name" TEXT NOT NULL,
    "project_description" TEXT,
    "project_status" TEXT NOT NULL DEFAULT 'PLANNED',
    "project_priority" TEXT NOT NULL DEFAULT 'MEDIUM',
    "lead_user_id" TEXT,
    "project_due_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("project_id")
);

-- CreateIndex
CREATE INDEX "idx_project_workspace_id" ON "projects"("workspace_id");

-- CreateIndex
CREATE INDEX "idx_project_workspace_teamspace" ON "projects"("workspace_id", "teamspace_tag");

-- CreateIndex
CREATE INDEX "idx_requirement_workspace_id" ON "Requirement"("workspace_id");

-- CreateIndex
CREATE INDEX "idx_requirement_workspace_project" ON "Requirement"("workspace_id", "project_id");

-- CreateIndex
CREATE INDEX "idx_requirement_workspace_status" ON "Requirement"("workspace_id", "requirement_status");

-- AddForeignKey
ALTER TABLE "Requirement" ADD CONSTRAINT "Requirement_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "Workspace"("workspace_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Requirement" ADD CONSTRAINT "Requirement_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("project_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "Workspace"("workspace_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_lead_user_id_fkey" FOREIGN KEY ("lead_user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
