/*
  Warnings:

  - You are about to drop the `roadmap_projects` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."roadmap_projects" DROP CONSTRAINT "roadmap_projects_project_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."roadmap_projects" DROP CONSTRAINT "roadmap_projects_roadmap_id_fkey";

-- DropTable
DROP TABLE "public"."roadmap_projects";

-- CreateTable
CREATE TABLE "roadmap_items" (
    "id" TEXT NOT NULL,
    "roadmap_id" TEXT NOT NULL,
    "project_id" TEXT,
    "requirement_id" TEXT,
    "phase" TEXT NOT NULL DEFAULT 'backlog',
    "item_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roadmap_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_roadmap_item_roadmap" ON "roadmap_items"("roadmap_id");

-- CreateIndex
CREATE INDEX "idx_roadmap_item_project" ON "roadmap_items"("project_id");

-- CreateIndex
CREATE INDEX "idx_roadmap_item_requirement" ON "roadmap_items"("requirement_id");

-- AddForeignKey
ALTER TABLE "roadmap_items" ADD CONSTRAINT "roadmap_items_roadmap_id_fkey" FOREIGN KEY ("roadmap_id") REFERENCES "roadmaps"("roadmap_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_items" ADD CONSTRAINT "roadmap_items_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("project_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roadmap_items" ADD CONSTRAINT "roadmap_items_requirement_id_fkey" FOREIGN KEY ("requirement_id") REFERENCES "Requirement"("requirement_id") ON DELETE CASCADE ON UPDATE CASCADE;
