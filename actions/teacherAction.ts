"use server";
import { auth } from "@/auth";
import {
  DayAvailability,
  ExistingAvailability,
} from "@/components/TeacherAvailabilityEditor";
import { db } from "@/drizzle/db";
import {
  teacherAvailabilityTable,
  teacherSubjects,
  teacherTable,
  usersTable,
} from "@/drizzle/schema";
import { count, ilike, lte } from "drizzle-orm";

export type TeacherFilters = {
  q?: string;
  subject?: string;
  maxPrice?: string;
  page?: string;
};

const PAGE_SIZE = 9;

export const getTeacherDirectory = async (filters: TeacherFilters) => {
  const page = Math.max(1, Number(filters?.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const conditions = [];

  if (filters.q) {
    conditions.push(ilike(usersTable.username, `%${filters.q}%`));
  }
  if (
    filters.subject &&
    (teacherSubjects.enumValues as readonly string[]).includes(filters.subject)
  ) {
    conditions.push(
      eq(
        teacherTable.subject,
        filters.subject as (typeof teacherSubjects.enumValues)[number],
      ),
    );
  }
  if (filters.maxPrice) {
    conditions.push(lte(teacherTable.price30, filters.maxPrice));
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        userId: usersTable.id,
        username: usersTable.username,
        profilePic: usersTable.profilePic,
        bio: usersTable.bio,
        subject: teacherTable.subject,
        price30: teacherTable.price30,
        price60: teacherTable.price60,
        video: teacherTable.video,
      })
      .from(teacherTable)
      .innerJoin(usersTable, eq(teacherTable.userId, usersTable.id))
      .where(where)
      .limit(PAGE_SIZE)
      .offset(offset),
    db
      .select({ total: count() })
      .from(teacherTable)
      .innerJoin(usersTable, eq(teacherTable.userId, usersTable.id))
      .where(where),
  ]);

  return {
    teachers: rows,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    currentPage: page,
  };
};

import { eq, and } from "drizzle-orm";

export const saveAvailabilityDay = async (
  teacherId: string,
  date: Date,
  entry: DayAvailability,
  timeZone: string,
) => {
  if (!teacherId || !date || !entry || !timeZone) {
    console.error("Missing data");
    return;
  }

  const session = await auth();

  if (!session?.user) {
    console.error("Not authenticated");
    return;
  }

  const teacher = await db.query.teacherTable.findFirst({
    where: {
      id: teacherId,
      userId: session.user.id,
    },
  });

  if (!teacher) {
    console.error("Teacher does not exist or does not belong to this user");
    return;
  }

  const toIso = (d: Date) => d.toISOString().slice(0, 10);
  const workingDayIso = toIso(date);

  const startTime = new Date(`${workingDayIso}T${entry.startTime}:00`);
  const endTime = new Date(`${workingDayIso}T${entry.endTime}:00`);

  try {
    await db
      .insert(teacherAvailabilityTable)
      .values({
        teacherId,
        workingDay: workingDayIso,
        startTime,
        endTime,
        timeZone,
      })
      .onConflictDoUpdate({
        target: [
          teacherAvailabilityTable.teacherId,
          teacherAvailabilityTable.workingDay,
        ],
        set: {
          startTime,
          endTime,
          timeZone,
        },
      });
  } catch (error) {
    console.error("Saving availability failed:", error);
  }
};

export async function getTeacherAvailability(
  teacherId: string,
): Promise<ExistingAvailability[]> {
  const rows = await db.query.teacherAvailabilityTable.findMany({
    where: { teacherId },
  });

  return rows.map((row) => ({
    workingDay: row.workingDay,
    startTime: row.startTime.toLocaleTimeString("en-GB", {
      timeZone: row.timeZone,
      hour: "2-digit",
      minute: "2-digit",
    }),
    endTime: row.endTime.toLocaleTimeString("en-GB", {
      timeZone: row.timeZone,
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));
}
