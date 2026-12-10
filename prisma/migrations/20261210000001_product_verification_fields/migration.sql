CREATE TYPE "FitAttribute" AS ENUM ('BARREL', 'BOOTCUT', 'CARGO', 'CARPENTER', 'LOOSE', 'RELAXED', 'REGULAR', 'STRAIGHT', 'UTILITY', 'WIDE_LEG');

ALTER TABLE "products"
  ADD COLUMN "fits" "FitAttribute"[] NOT NULL DEFAULT ARRAY[]::"FitAttribute"[],
  ADD COLUMN "fit_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "colour" VARCHAR(80),
  ADD COLUMN "colour_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "wash" VARCHAR(100),
  ADD COLUMN "wash_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "original_price_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "fabric" VARCHAR(160),
  ADD COLUMN "fabric_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "composition" VARCHAR(200),
  ADD COLUMN "composition_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "care_instructions" TEXT,
  ADD COLUMN "care_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "size_guide" JSONB,
  ADD COLUMN "size_guide_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "new_arrival_date" DATE,
  ADD COLUMN "new_arrival_date_verification" "VerificationStatus" NOT NULL DEFAULT 'PENDING';
