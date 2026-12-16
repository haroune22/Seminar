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
CREATE INDEX "teacherId_idx" ON "teacherAvailability" ("teacherId");--> statement-breakpoint
ALTER TABLE "teacherAvailability" ADD CONSTRAINT "teacherAvailability_teacherId_teacher_id_fkey" FOREIGN KEY ("teacherId") REFERENCES "teacher"("id") ON DELETE CASCADE;