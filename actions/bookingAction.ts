"use server";

import { auth } from "@/auth";
import { BookableSlot } from "@/components/BookingSessionDialog";
import { db } from "@/drizzle/db";
import { teacherBookingsTable } from "@/drizzle/schema";
import { userAgent } from "next/server";

type TimeRange = {
  startTime: Date;
  endTime: Date;
};

export const getAvailableSlot = async (
  workingDay: string,
  teacherId: string,
) => {
  const session = await auth();

  if (!session?.user.id) {
    console.log("unauthorized");
    return [];
  }

  const student = await db.query.usersTable.findFirst({
    where: { id: session.user.id },
  });

  if (!student) {
    console.log("student not found");
    return [];
  }

  const teacherProfile = await db.query.teacherTable.findFirst({
    where: { id: teacherId },
  });

  if (!teacherProfile) {
    console.log("not a teacher");
    return [];
  }

  try {
    const availability = await db.query.teacherAvailabilityTable.findFirst({
      where: {
        teacherId: teacherProfile.id,
        workingDay,
      },
    });

    if (!availability) {
      console.log("no availability for this day");
      return [];
    }

    const bookings = await db.query.teacherBookingsTable.findMany({
      where: {
        teacherId: teacherProfile.id,
        workingDay,
      },
    });

    let freeRanges: TimeRange[] = [
      { startTime: availability.startTime, endTime: availability.endTime },
    ];

    for (const booking of bookings) {
      const nextFreeRanges: TimeRange[] = [];

      for (const range of freeRanges) {
        const bookingStart = booking.startTime.getTime();
        const bookingEnd = booking.endTime.getTime();
        const rangeStart = range.startTime.getTime();
        const rangeEnd = range.endTime.getTime();

        const overlaps = bookingStart < rangeEnd && bookingEnd > rangeStart;

        if (!overlaps) {
          nextFreeRanges.push(range);
          continue;
        }

        if (bookingStart > rangeStart) {
          nextFreeRanges.push({
            startTime: range.startTime,
            endTime: booking.startTime,
          });
        }

        if (bookingEnd < rangeEnd) {
          nextFreeRanges.push({
            startTime: booking.endTime,
            endTime: range.endTime,
          });
        }
      }
      freeRanges = nextFreeRanges;
    }

    return freeRanges;
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const confirmBooking = async (
  teacherId: string,
  slot: BookableSlot,
  duration: 30 | 60,
  dayLabel: string,
) => {
  const session = await auth();

  if (!session?.user.id) {
    console.log("unauthorized");
    return;
  }

  const student = await db.query.usersTable.findFirst({
    where: { id: session.user.id },
  });

  if (!student) {
    console.log("student not found");
    return;
  }

  const teacherProfile = await db.query.teacherTable.findFirst({
    where: { id: teacherId },
  });

  if (!teacherProfile) {
    console.log("not a teacher");
    return;
  }

  const price =
    duration === 30 ? teacherProfile.price30 : teacherProfile.price60;

  const timeDuration = duration === 30 ? "30" : "60";
  try {
    const booking = await db.insert(teacherBookingsTable).values({
      teacherId,
      studentId: session.user.id,
      price,
      duration: timeDuration,
      startTime: slot.startTime,
      endTime: slot.endTime,
      workingDay: dayLabel,
      status: "pending",
    });
    // console.log(booking);
  } catch (error) {
    console.error(error);
    return;
  }
};
