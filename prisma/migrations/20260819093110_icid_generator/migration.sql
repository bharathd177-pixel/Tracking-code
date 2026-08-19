-- CreateTable
CREATE TABLE "icid_source_page" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "generated_codes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "base" TEXT,
    "sequence" INTEGER,
    "segments" JSONB NOT NULL,
    "wmr_number" TEXT,
    "created_by" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "generated_codes_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "icid_source_page_code_key" ON "icid_source_page"("code");

-- CreateIndex
CREATE INDEX "generated_codes_type_base_idx" ON "generated_codes"("type", "base");

-- CreateIndex
CREATE UNIQUE INDEX "generated_codes_type_code_key" ON "generated_codes"("type", "code");
