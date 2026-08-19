-- AlterTable
ALTER TABLE "generated_codes" ADD COLUMN "uniqueness_key" TEXT;

-- CreateTable
CREATE TABLE "lid_site" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "lid_location" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "lid_page_product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ecid_medium" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ecid_product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ecid_promotion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ecid_campaign" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "lid_site_label_key" ON "lid_site"("label");

-- CreateIndex
CREATE UNIQUE INDEX "lid_location_code_key" ON "lid_location"("code");

-- CreateIndex
CREATE UNIQUE INDEX "lid_page_product_code_key" ON "lid_page_product"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ecid_medium_code_key" ON "ecid_medium"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ecid_product_code_key" ON "ecid_product"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ecid_promotion_code_key" ON "ecid_promotion"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ecid_campaign_code_key" ON "ecid_campaign"("code");

-- CreateIndex
CREATE UNIQUE INDEX "generated_codes_type_uniqueness_key_key" ON "generated_codes"("type", "uniqueness_key");
