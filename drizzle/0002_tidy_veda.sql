ALTER TABLE "sets" DROP CONSTRAINT "sets_collection_id_collections_id_fk";
--> statement-breakpoint
ALTER TABLE "sets" ALTER COLUMN "collection_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "sets" ADD CONSTRAINT "sets_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."collections"("id") ON DELETE cascade ON UPDATE no action;