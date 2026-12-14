import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_guide_downloads_guide" AS ENUM('lankaqr');
   CREATE TYPE "public"."enum_guide_downloads_language" AS ENUM('en', 'si', 'ta');
   CREATE TABLE "guide_downloads" (
   	"id" serial PRIMARY KEY NOT NULL,
   	"name" varchar NOT NULL,
   	"business" varchar,
   	"phone" varchar NOT NULL,
   	"email" varchar,
   	"guide" "enum_guide_downloads_guide" DEFAULT 'lankaqr' NOT NULL,
   	"language" "enum_guide_downloads_language" DEFAULT 'en' NOT NULL,
   	"crm_lead" varchar,
   	"crm_error" varchar,
   	"website" varchar,
   	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
   	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );
   CREATE INDEX "guide_downloads_updated_at_idx" ON "guide_downloads" USING btree ("updated_at");
   CREATE INDEX "guide_downloads_created_at_idx" ON "guide_downloads" USING btree ("created_at");
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "guide_downloads_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_guide_downloads_fk" FOREIGN KEY ("guide_downloads_id") REFERENCES "public"."guide_downloads"("id") ON DELETE cascade ON UPDATE no action;
   CREATE INDEX "payload_locked_documents_rels_guide_downloads_id_idx" ON "payload_locked_documents_rels" USING btree ("guide_downloads_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_guide_downloads_fk";
   DROP INDEX "payload_locked_documents_rels_guide_downloads_id_idx";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "guide_downloads_id";
   DROP TABLE "guide_downloads" CASCADE;
   DROP TYPE "public"."enum_guide_downloads_guide";
   DROP TYPE "public"."enum_guide_downloads_language";`)
}
