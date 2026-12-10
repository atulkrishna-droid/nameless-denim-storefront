ALTER TABLE "products"
  ADD COLUMN "source_product_id" INTEGER,
  ADD COLUMN "source_url" VARCHAR(2048),
  ADD COLUMN "source_status" VARCHAR(32),
  ADD COLUMN "source_observed_at" TIMESTAMPTZ(3),
  ADD COLUMN "source_observed_price_inr" DECIMAL(10,2),
  ADD COLUMN "source_observed_regular_price_inr" DECIMAL(10,2),
  ADD COLUMN "source_on_sale_at_extraction" BOOLEAN,
  ADD COLUMN "source_short_description_html" TEXT,
  ADD COLUMN "source_description_html" TEXT;

CREATE UNIQUE INDEX "products_source_product_id_key" ON "products"("source_product_id");
CREATE INDEX "products_source_status_source_observed_at_idx" ON "products"("source_status", "source_observed_at");
ALTER TABLE "products" ADD CONSTRAINT "products_source_prices_nonnegative_check"
  CHECK (("source_observed_price_inr" IS NULL OR "source_observed_price_inr" >= 0)
     AND ("source_observed_regular_price_inr" IS NULL OR "source_observed_regular_price_inr" >= 0));

ALTER TABLE "product_variants"
  ADD COLUMN "source_variant_id" INTEGER,
  ADD COLUMN "source_availability_observed" "InventoryStatus",
  ADD COLUMN "source_observed_price_inr" DECIMAL(10,2),
  ADD COLUMN "source_observed_at" TIMESTAMPTZ(3);
CREATE UNIQUE INDEX "product_variants_source_variant_id_key" ON "product_variants"("source_variant_id");
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_source_price_nonnegative_check"
  CHECK ("source_observed_price_inr" IS NULL OR "source_observed_price_inr" >= 0);

ALTER TABLE "product_images"
  ADD COLUMN "source_image_id" INTEGER,
  ADD COLUMN "source_url" VARCHAR(2048),
  ADD COLUMN "source_alt_text" VARCHAR(300),
  ADD COLUMN "source_sha256" CHAR(64),
  ADD COLUMN "source_mime_type" VARCHAR(80),
  ADD COLUMN "width" INTEGER,
  ADD COLUMN "height" INTEGER;
CREATE UNIQUE INDEX "product_images_source_image_id_key" ON "product_images"("source_image_id");
CREATE INDEX "product_images_source_sha256_idx" ON "product_images"("source_sha256");
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_positive_dimensions_check"
  CHECK (("width" IS NULL OR "width" > 0) AND ("height" IS NULL OR "height" > 0));

CREATE TABLE "product_collections" (
  "product_id" TEXT NOT NULL,
  "collection" "Collection" NOT NULL,
  "source_category_id" INTEGER,
  CONSTRAINT "product_collections_pkey" PRIMARY KEY ("product_id", "collection")
);
CREATE INDEX "product_collections_collection_product_id_idx" ON "product_collections"("collection", "product_id");
ALTER TABLE "product_collections" ADD CONSTRAINT "product_collections_product_id_fkey"
  FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "product_related" (
  "product_id" TEXT NOT NULL,
  "related_product_id" TEXT NOT NULL,
  CONSTRAINT "product_related_pkey" PRIMARY KEY ("product_id", "related_product_id"),
  CONSTRAINT "product_related_not_self_check" CHECK ("product_id" <> "related_product_id")
);
CREATE INDEX "product_related_related_product_id_idx" ON "product_related"("related_product_id");
ALTER TABLE "product_related" ADD CONSTRAINT "product_related_product_id_fkey"
  FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "product_related" ADD CONSTRAINT "product_related_related_product_id_fkey"
  FOREIGN KEY ("related_product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
