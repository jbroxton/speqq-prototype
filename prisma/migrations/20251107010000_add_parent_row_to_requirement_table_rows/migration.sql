-- Add parent_row_id column to requirement table rows for hierarchy support
ALTER TABLE "RequirementTableRow"
ADD COLUMN "parent_row_id" TEXT,
ADD CONSTRAINT "RequirementTableRow_parent_row_id_fkey"
  FOREIGN KEY ("parent_row_id") REFERENCES "RequirementTableRow"("row_id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "idx_requirement_table_row_parent"
  ON "RequirementTableRow" ("table_id", "parent_row_id");
