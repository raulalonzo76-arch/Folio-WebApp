-- ============================================================
-- FOLIO — Schema inicial completo
-- Ejecutar en Supabase → SQL Editor
-- Orden: este archivo PRIMERO, luego supabase-trigger.sql
-- ============================================================

-- Enums
CREATE TYPE "OrgType" AS ENUM ('individual', 'agency');
CREATE TYPE "UserRole" AS ENUM ('admin', 'agent');
CREATE TYPE "UserPlan" AS ENUM ('per_use', 'monthly', 'annual', 'agency');
CREATE TYPE "PropertyStatus" AS ENUM ('active', 'paused', 'sold');
CREATE TYPE "FileType" AS ENUM ('image', 'pdf', 'link');
CREATE TYPE "SourceType" AS ENUM ('upload', 'portal_link', 'project_link');
CREATE TYPE "SheetStatus" AS ENUM ('queued', 'processing', 'ready', 'error');
CREATE TYPE "TransactionType" AS ENUM ('per_use', 'subscription_monthly', 'subscription_annual', 'agency_monthly', 'agency_annual');
CREATE TYPE "TransactionStatus" AS ENUM ('pending', 'succeeded', 'failed', 'refunded');

-- organizations
CREATE TABLE "organizations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(200) NOT NULL,
    "type" "OrgType" NOT NULL DEFAULT 'individual',
    "logo_url" TEXT,
    "brand_color" VARCHAR(7),
    "contact_email" VARCHAR(300) NOT NULL,
    "contact_phone" VARCHAR(30),
    "website_url" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- users
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "org_id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "email" VARCHAR(300) NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'admin',
    "avatar_url" TEXT,
    "plan" "UserPlan" NOT NULL DEFAULT 'per_use',
    "stripe_customer_id" VARCHAR(100),
    "stripe_subscription_id" VARCHAR(100),
    "plan_active" BOOLEAN NOT NULL DEFAULT true,
    "plan_expires_at" TIMESTAMPTZ(6),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- developments
CREATE TABLE "developments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "owner_user_id" UUID NOT NULL,
    "org_id" UUID NOT NULL,
    "name" VARCHAR(300) NOT NULL,
    "description_ai" TEXT,
    "address" TEXT,
    "country" VARCHAR(100),
    "city" VARCHAR(100),
    "amenities" TEXT[],
    "website_url" TEXT,
    "extra_links" TEXT[],
    "data_extracted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "developments_pkey" PRIMARY KEY ("id")
);

-- properties
CREATE TABLE "properties" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "owner_user_id" UUID NOT NULL,
    "org_id" UUID NOT NULL,
    "development_id" UUID,
    "title" VARCHAR(300) NOT NULL,
    "type" VARCHAR(100),
    "status" "PropertyStatus" NOT NULL DEFAULT 'active',
    "price" DECIMAL(15,2),
    "currency" VARCHAR(10) NOT NULL DEFAULT 'MXN',
    "address" TEXT,
    "country" VARCHAR(100),
    "city" VARCHAR(100),
    "area_m2" DECIMAL(10,2),
    "bedrooms" SMALLINT,
    "bathrooms" SMALLINT,
    "parking" SMALLINT,
    "description_ai" TEXT,
    "features_ai" TEXT[],
    "portal_url" TEXT,
    "public_slug" VARCHAR(200) NOT NULL,
    "active_sheet_id" UUID,
    "data_extracted" BOOLEAN NOT NULL DEFAULT false,
    "data_confirmed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- files
CREATE TABLE "files" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "property_id" UUID,
    "development_id" UUID,
    "org_id" UUID NOT NULL,
    "file_type" "FileType" NOT NULL,
    "original_name" VARCHAR(300),
    "storage_url" TEXT,
    "external_url" TEXT,
    "size_bytes" INTEGER,
    "page_count" SMALLINT,
    "source_type" "SourceType" NOT NULL,
    "extracted_text" TEXT,
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "files_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "files_property_or_development_check"
        CHECK ((property_id IS NULL) != (development_id IS NULL))
);

-- sheets
CREATE TABLE "sheets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "property_id" UUID NOT NULL,
    "generated_by" UUID NOT NULL,
    "org_id" UUID NOT NULL,
    "prompt_original" TEXT NOT NULL,
    "prompt_refined" TEXT,
    "feedback" TEXT,
    "pdf_url" TEXT,
    "public_url" TEXT,
    "version" SMALLINT NOT NULL DEFAULT 1,
    "status" "SheetStatus" NOT NULL DEFAULT 'queued',
    "ai_model" VARCHAR(100),
    "tokens_used" INTEGER,
    "inngest_job_id" VARCHAR(200),
    "error_message" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "sheets_pkey" PRIMARY KEY ("id")
);

-- transactions
CREATE TABLE "transactions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "org_id" UUID NOT NULL,
    "sheet_id" UUID,
    "stripe_payment_id" VARCHAR(200),
    "type" "TransactionType" NOT NULL,
    "amount_mxn" DECIMAL(10,2) NOT NULL,
    "currency_charged" VARCHAR(10) NOT NULL DEFAULT 'MXN',
    "status" "TransactionStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- Foreign keys
ALTER TABLE "users" ADD CONSTRAINT "users_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "developments" ADD CONSTRAINT "developments_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "developments" ADD CONSTRAINT "developments_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "properties" ADD CONSTRAINT "properties_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "properties" ADD CONSTRAINT "properties_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "properties" ADD CONSTRAINT "properties_development_id_fkey" FOREIGN KEY ("development_id") REFERENCES "developments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "files" ADD CONSTRAINT "files_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "files" ADD CONSTRAINT "files_development_id_fkey" FOREIGN KEY ("development_id") REFERENCES "developments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "files" ADD CONSTRAINT "files_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sheets" ADD CONSTRAINT "sheets_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sheets" ADD CONSTRAINT "sheets_generated_by_fkey" FOREIGN KEY ("generated_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sheets" ADD CONSTRAINT "sheets_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Indexes
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_org_id_idx" ON "users"("org_id");
CREATE UNIQUE INDEX "properties_public_slug_key" ON "properties"("public_slug");
CREATE INDEX "properties_org_id_status_idx" ON "properties"("org_id", "status");
CREATE INDEX "files_property_id_idx" ON "files"("property_id");
CREATE INDEX "files_development_id_idx" ON "files"("development_id");
CREATE INDEX "sheets_property_id_idx" ON "sheets"("property_id");
CREATE INDEX "sheets_property_version_idx" ON "sheets"("property_id", "version" DESC);
