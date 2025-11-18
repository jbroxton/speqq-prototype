-- Migration generated manually: create requirement tables

CREATE TABLE "RequirementTable" (
    "table_id" TEXT PRIMARY KEY,
    "requirement_id" TEXT NOT NULL,
    "table_title" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT "RequirementTable_requirement_id_fkey" FOREIGN KEY ("requirement_id") REFERENCES "Requirement"("requirement_id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "idx_requirement_table_requirement_id" ON "RequirementTable" ("requirement_id");

CREATE TABLE "RequirementTableRow" (
    "row_id" TEXT PRIMARY KEY,
    "table_id" TEXT NOT NULL,
    "row_order" INTEGER DEFAULT 0 NOT NULL,
    "title" TEXT DEFAULT '' NOT NULL,
    "summary" TEXT DEFAULT '' NOT NULL,
    "owner" TEXT DEFAULT '' NOT NULL,
    "status" "RequirementStatus" DEFAULT 'DRAFT' NOT NULL,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT "RequirementTableRow_table_id_fkey" FOREIGN KEY ("table_id") REFERENCES "RequirementTable"("table_id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "idx_requirement_table_row_table_id" ON "RequirementTableRow" ("table_id");
CREATE INDEX "idx_requirement_table_row_order" ON "RequirementTableRow" ("table_id", "row_order");
