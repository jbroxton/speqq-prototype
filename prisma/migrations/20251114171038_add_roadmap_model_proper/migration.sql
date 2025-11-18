/*
  Warnings:

  - You are about to drop the column `roadmap_order` on the `projects` table. All the data in the column will be lost.
  - You are about to drop the column `roadmap_phase` on the `projects` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."idx_project_roadmap_phase";

-- AlterTable
ALTER TABLE "projects" DROP COLUMN "roadmap_order",
DROP COLUMN "roadmap_phase";

-- CreateTable
CREATE TABLE "roadmaps" (
    "roadmap_id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "roadmap_name" TEXT NOT NULL DEFAULT 'Untitled roadmap',
    "roadmap_description" TEXT,
    "roadmap_body" TEXT,
    "owner_user_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "roadmaps_pkey" PRIMARY KEY ("roadmap_id")
);

-- CreateTable
CREATE TABLE "roadmap_projects" (
    "id" TEXT NOT NULL,
    "roadmap_id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "phase" TEXT NOT NULL DEFAULT 'backlog',
    "item_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roadmap_projects_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_roadmap_workspace_id" ON "roadmaps"("workspace_id");

-- CreateIndex
CREATE INDEX "idx_roadmap_project_roadmap" ON "roadmap_projects"("roadmap_id");

-- CreateIndex
CREATE INDEX "idx_roadmap_project_project" ON "roadmap_projects"("project_id");

-- CreateIndex
CREATE UNIQUE INDEX "roadmap_projects_roadmap_id_project_id_key" ON "roadmap_projects"("roadmap_id", "project_id");

-- AddForeignKey
ALTER TABLE "roadmaps" ADD CONSTRAINT "roadmaps_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "Workspace"("workspace_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmaps" ADD CONSTRAINT "roadmaps_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "User"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_projects" ADD CONSTRAINT "roadmap_projects_roadmap_id_fkey" FOREIGN KEY ("roadmap_id") REFERENCES "roadmaps"("roadmap_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_projects" ADD CONSTRAINT "roadmap_projects_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("project_id") ON DELETE CASCADE ON UPDATE CASCADE;
