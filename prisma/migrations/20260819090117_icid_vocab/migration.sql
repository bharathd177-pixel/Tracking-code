-- CreateTable
CREATE TABLE "ref_country" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ref_language" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ref_product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "icid_device" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "icid_location" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "icid_subproduct" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    CONSTRAINT "icid_subproduct_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ref_product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ref_country_code_key" ON "ref_country"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ref_language_code_key" ON "ref_language"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ref_product_code_key" ON "ref_product"("code");

-- CreateIndex
CREATE UNIQUE INDEX "icid_device_code_key" ON "icid_device"("code");

-- CreateIndex
CREATE UNIQUE INDEX "icid_location_code_key" ON "icid_location"("code");

-- CreateIndex
CREATE UNIQUE INDEX "icid_subproduct_product_id_code_key" ON "icid_subproduct"("product_id", "code");
