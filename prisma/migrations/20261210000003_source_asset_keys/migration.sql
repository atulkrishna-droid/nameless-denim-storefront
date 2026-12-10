ALTER TABLE "product_variants" ADD COLUMN "source_sku" VARCHAR(80);
ALTER TABLE "product_images" ADD COLUMN "source_key" VARCHAR(64);
CREATE UNIQUE INDEX "product_images_source_key_key" ON "product_images"("source_key");
