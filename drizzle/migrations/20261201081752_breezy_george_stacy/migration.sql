CREATE TYPE "subject" AS ENUM('English', 'Spanish', 'French', 'German', 'Arabic', 'Math', 'Chemistry', 'Physics', 'Acting', 'Singing', 'Economics', 'Finance', 'Marketing', 'Design', 'Programming Languages', 'Software Development', 'Data Science', 'History', 'Literature', 'Law', 'Philosophy', 'Cooking & Baking', 'Sports & Fitness');--> statement-breakpoint
CREATE TABLE "teacher" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"userId" uuid NOT NULL UNIQUE,
	"subject" "subject" NOT NULL,
	"price30" numeric NOT NULL,
	"price60" numeric NOT NULL,
	"resume" text,
	"video" text,
	"workExp" varchar(500),
	"updatedAt" timestamp DEFAULT now(),
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "subject_idx" ON "teacher" ("subject");--> statement-breakpoint
ALTER TABLE "teacher" ADD CONSTRAINT "teacher_userId_users_id_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;