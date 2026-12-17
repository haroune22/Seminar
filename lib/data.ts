import { teacherSubjects } from "@/drizzle/schema";

export const subjects = [...teacherSubjects.enumValues];

export const WEEK_COUNT = 4;
