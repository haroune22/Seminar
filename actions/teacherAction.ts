import { db } from "@/drizzle/db";
import { teacherSubjects, teacherTable, usersTable } from "@/drizzle/schema";
import { and, count, eq, ilike, lte } from "drizzle-orm";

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
