CREATE TYPE "bookingDuration" AS ENUM('30', '60');--> statement-breakpoint
CREATE TYPE "bookingStatus" AS ENUM('pending', 'confirmed', 'cancelled_by_student', 'cancelled_by_teacher', 'no-show', 'completed');--> statement-breakpoint
CREATE TYPE "subject" AS ENUM('English', 'Spanish', 'French', 'German', 'Arabic', 'Math', 'Chemistry', 'Physics', 'Acting', 'Singing', 'Economics', 'Finance', 'Marketing', 'Design', 'Programming Languages', 'Software Development', 'Data Science', 'History', 'Literature', 'Law', 'Philosophy', 'Cooking & Baking', 'Sports & Fitness');--> statement-breakpoint
CREATE TYPE "role" AS ENUM('Student', 'Teacher');--> statement-breakpoint
CREATE TABLE "follows" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"followerId" uuid NOT NULL,
	"followingId" uuid NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "follows_pair_unique" UNIQUE("followerId","followingId"),
	CONSTRAINT "follows_must_differ" CHECK ("followerId" <> "followingId")
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"title" varchar(100) NOT NULL,
	"content" varchar(500) NOT NULL,
	"media" varchar(500),
	"authorId" uuid NOT NULL,
	"updatedAt" timestamp DEFAULT now(),
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "teacherAvailability" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"teacherId" uuid NOT NULL,
	"workingDay" date NOT NULL,
	"timeZone" varchar(100) NOT NULL,
	"startTime" timestamp with time zone NOT NULL,
	"endTime" timestamp with time zone NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	CONSTRAINT "teacher_day_unique" UNIQUE("teacherId","workingDay"),
	CONSTRAINT "availability_time_order" CHECK ("endTime" > "startTime")
);
--> statement-breakpoint
CREATE TABLE "teacherBookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"teacherId" uuid NOT NULL,
	"studentId" uuid NOT NULL,
	"startTime" timestamp with time zone NOT NULL,
	"endTime" timestamp with time zone NOT NULL,
	"price" numeric NOT NULL,
	"duration" "bookingDuration" NOT NULL,
	"status" "bookingStatus" DEFAULT 'pending'::"bookingStatus" NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone,
	CONSTRAINT "teacher_booking_time_unique" UNIQUE("teacherId","startTime","endTime"),
	CONSTRAINT "booking_time_order" CHECK ("endTime" > "startTime")
);
--> statement-breakpoint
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
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"username" varchar(255) NOT NULL,
	"bio" text,
	"age" integer,
	"email" varchar(255) NOT NULL UNIQUE,
	"password" varchar(255) NOT NULL,
	"profilePic" varchar(255),
	"role" "role" DEFAULT 'Student'::"role" NOT NULL,
	"updatedAt" timestamp DEFAULT now(),
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "followerId_idx" ON "follows" ("followerId");--> statement-breakpoint
CREATE INDEX "followingId_idx" ON "follows" ("followingId");--> statement-breakpoint
CREATE INDEX "authorId_unique_idx" ON "posts" ("authorId");--> statement-breakpoint
CREATE INDEX "teacherId_idx" ON "teacherAvailability" ("teacherId");--> statement-breakpoint
CREATE INDEX "teacherId_Booking_idx" ON "teacherBookings" ("teacherId");--> statement-breakpoint
CREATE INDEX "studentId_idx" ON "teacherBookings" ("studentId");--> statement-breakpoint
CREATE INDEX "subject_idx" ON "teacher" ("subject");--> statement-breakpoint
ALTER TABLE "follows" ADD CONSTRAINT "follows_followerId_users_id_fkey" FOREIGN KEY ("followerId") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "follows" ADD CONSTRAINT "follows_followingId_users_id_fkey" FOREIGN KEY ("followingId") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_authorId_users_id_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "teacherAvailability" ADD CONSTRAINT "teacherAvailability_teacherId_teacher_id_fkey" FOREIGN KEY ("teacherId") REFERENCES "teacher"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "teacherBookings" ADD CONSTRAINT "teacherBookings_teacherId_teacher_id_fkey" FOREIGN KEY ("teacherId") REFERENCES "teacher"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "teacherBookings" ADD CONSTRAINT "teacherBookings_studentId_users_id_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "teacher" ADD CONSTRAINT "teacher_userId_users_id_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE;