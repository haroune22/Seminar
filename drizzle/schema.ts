import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const timestamps = {
  updatedAt: timestamp()
    .$onUpdate(() => new Date())
    .defaultNow(),
  createdAt: timestamp().defaultNow().notNull(),
};

export const bookingDurationEnum = pgEnum("bookingDuration", ["30", "60"]);
export const bookingStatusEnum = pgEnum("bookingStatus", [
  "pending",
  "confirmed",
  "cancelled_by_student",
  "cancelled_by_teacher",
  "no-show",
  "completed",
]);

export const teacherSubjects = pgEnum("subject", [
  "English",
  "Spanish",
  "French",
  "German",
  "Arabic",
  "Math",
  "Chemistry",
  "Physics",
  "Acting",
  "Singing",
  "Economics",
  "Finance",
  "Marketing",
  "Design",
  "Programming Languages",
  "Software Development",
  "Data Science",
  "History",
  "Literature",
  "Law",
  "Philosophy",
  "Cooking & Baking",
  "Sports & Fitness",
]);

export const userRoles = pgEnum("role", ["Student", "Teacher"]);

export const usersTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  username: varchar({ length: 255 }).notNull(),
  bio: text(),
  age: integer(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: varchar({ length: 255 }).notNull(),
  profilePic: varchar({ length: 255 }),
  role: userRoles().default("Student").notNull(),
  //posts: Posts[]
  //following: Follows[]
  //followedBy: Follows[]
  ...timestamps,
});

export const postsTable = pgTable(
  "posts",
  {
    id: uuid().primaryKey().defaultRandom(),
    title: varchar({ length: 100 }).notNull(),
    content: varchar({ length: 500 }).notNull(),
    media: varchar({ length: 500 }),
    authorId: uuid("authorId")
      .references(() => usersTable.id, { onDelete: "cascade" })
      .notNull(),
    ...timestamps,
  },
  (table) => [index("authorId_unique_idx").on(table.authorId)],
);

export const followsTable = pgTable(
  "follows",
  {
    id: uuid().primaryKey().defaultRandom(),
    followerId: uuid()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    followingId: uuid()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp().defaultNow().notNull(),
  },
  (table) => [
    index("followerId_idx").on(table.followerId),
    index("followingId_idx").on(table.followingId),
    unique("follows_pair_unique").on(table.followerId, table.followingId),
    check(
      "follows_must_differ",
      sql`${table.followerId} <> ${table.followingId}`,
    ),
  ],
);

export const teacherTable = pgTable(
  "teacher",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .unique()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    subject: teacherSubjects().notNull(),
    price30: numeric().notNull(),
    price60: numeric().notNull(),
    resume: text(),
    video: text(),
    workExp: varchar({ length: 500 }),
    ...timestamps,
  },
  (table) => [index("subject_idx").on(table.subject)],
);

export const teacherAvailabilityTable = pgTable(
  "teacherAvailability",
  {
    id: uuid().primaryKey().defaultRandom(),
    teacherId: uuid()
      .notNull()
      .references(() => teacherTable.id, { onDelete: "cascade" }),
    workingDay: date("workingDay").notNull(),
    timeZone: varchar("timeZone", { length: 100 }).notNull(),
    startTime: timestamp("startTime", { withTimezone: true }).notNull(),
    endTime: timestamp("endTime", { withTimezone: true }).notNull(),
    createdAt: timestamp("createdAt", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updatedAt", { withTimezone: true }).$onUpdate(
      () => new Date(),
    ),
  },
  (table) => [
    index("teacherId_idx").on(table.teacherId),
    unique("teacher_day_unique").on(table.teacherId, table.workingDay),
    check(
      "availability_time_order",
      sql`${table.endTime} > ${table.startTime}`,
    ),
  ],
);

export const teacherBookingsTable = pgTable(
  "teacherBookings",
  {
    id: uuid().primaryKey().defaultRandom(),
    teacherId: uuid()
      .notNull()
      .references(() => teacherTable.id, { onDelete: "cascade" }),
    studentId: uuid()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    workingDay: date("workingDay").notNull(),
    startTime: timestamp("startTime", { withTimezone: true }).notNull(),
    endTime: timestamp("endTime", { withTimezone: true }).notNull(),
    price: numeric("price").notNull(),
    duration: bookingDurationEnum().notNull(),
    status: bookingStatusEnum().default("pending").notNull(),
    createdAt: timestamp("createdAt", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updatedAt", { withTimezone: true }).$onUpdate(
      () => new Date(),
    ),
  },
  (table) => [
    index("teacherId_Booking_idx").on(table.teacherId),
    index("studentId_idx").on(table.studentId),
    check("booking_time_order", sql`${table.endTime} > ${table.startTime}`),
    unique("teacher_booking_time_unique").on(
      table.teacherId,
      table.startTime,
      table.endTime,
    ),
  ],
);
