import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
  usersTable: {
    posts: r.many.postsTable(),
    following: r.many.followsTable({ alias: "followedSide" }),
    followers: r.many.followsTable({ alias: "followerSide" }),
    teacherProfile: r.one.teacherTable(),
    Bookings: r.many.teacherBookingsTable(),
  },
  postsTable: {
    author: r.one.usersTable({
      from: r.postsTable.authorId,
      to: r.usersTable.id,
    }),
  },
  followsTable: {
    followers: r.one.usersTable({
      from: r.followsTable.followerId,
      to: r.usersTable.id,
      alias: "followerSide",
    }),
    following: r.one.usersTable({
      from: r.followsTable.followingId,
      to: r.usersTable.id,
      alias: "followedSide",
    }),
  },
  teacherTable: {
    user: r.one.usersTable({
      from: r.teacherTable.userId,
      to: r.usersTable.id,
    }),
    teacherAvailability: r.many.teacherAvailabilityTable(),
    teacherBookings: r.many.teacherBookingsTable({}),
  },
  teacherAvailabilityTable: {
    teacher: r.one.teacherTable({
      from: r.teacherAvailabilityTable.teacherId,
      to: r.teacherTable.id,
    }),
  },
  teacherBookingsTable: {
    teacher: r.one.teacherTable({
      from: r.teacherBookingsTable.teacherId,
      to: r.teacherTable.id,
    }),
    student: r.one.usersTable({
      from: r.teacherBookingsTable.studentId,
      to: r.usersTable.id,
    }),
  },
}));
