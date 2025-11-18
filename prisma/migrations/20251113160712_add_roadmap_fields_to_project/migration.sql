-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "roadmap_order" INTEGER,
ADD COLUMN     "roadmap_phase" TEXT;

-- CreateIndex
CREATE INDEX "idx_project_roadmap_phase" ON "projects"("workspace_id", "roadmap_phase");
