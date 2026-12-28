"use server";

import { auth } from "@/auth";
import { db } from "@/drizzle/db";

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
          // This booking has nothing to do with this range, keep it as-is.
          nextFreeRanges.push(range);
          continue;
        }

        // "Before" leftover: only exists if the booking starts strictly
        // after this range's start.
        if (bookingStart > rangeStart) {
          nextFreeRanges.push({
            startTime: range.startTime,
            endTime: booking.startTime,
          });
        }

        // "After" leftover: only exists if the booking ends strictly
        // before this range's end.
        if (bookingEnd < rangeEnd) {
          nextFreeRanges.push({
            startTime: booking.endTime,
            endTime: range.endTime,
          });
        }

        // If neither condition was true, the booking fully covers this
        // range — nothing survives, and we push nothing for it.
      }

      // This booking's result becomes the input for the next booking.
      freeRanges = nextFreeRanges;
    }

    return freeRanges;
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const confirmBooking = async () => {};
