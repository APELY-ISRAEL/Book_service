ALTER TABLE "avis" ADD COLUMN "owner_reply" text;--> statement-breakpoint
ALTER TABLE "avis" ADD COLUMN "owner_replied_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "deactivated_at" timestamp with time zone;