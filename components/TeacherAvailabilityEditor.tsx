"use client";
import { WEEK_COUNT } from "@/lib/data";
import { getWeeks } from "@/lib/weeks";
import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { BookableSlot, BookSessionDialog } from "./BookingSessionDialog";

export type DayAvailability = {
  isAvailable: boolean;
  startTime: string;
  endTime: string;
};

export type ExistingAvailability = {
  workingDay: string;
  startTime: string;
  endTime: string;
};

type TeacherAvailabilityEditorProps = {
  teacherId: string;
  teacherName: string;
  price30: string;
  price60: string;
  existingAvailability: ExistingAvailability[];
  isOwnProfile: boolean;
  canBook: boolean;
  onSaveDay?: (
    teacherId: string,
    date: Date,
    data: DayAvailability,
    timeZone: string,
  ) => void | Promise<void>;
  onFetchSlots: (
    workingDay: string,
    teacherId: string,
  ) => Promise<{ startTime: Date; endTime: Date }[]>;
  onConfirmBooking?: (
    teacherId: string,
    slot: { startTime: Date; endTime: Date },
    duration: 30 | 60,
    dayLabel: string,
  ) => void | Promise<void>;
};

const TeacherAvailabilityEditor = ({
  teacherId,
  teacherName,
  price30,
  price60,
  existingAvailability,
  isOwnProfile,
  canBook,
  onSaveDay,
  onFetchSlots,
  onConfirmBooking,
}: TeacherAvailabilityEditorProps) => {
  const weeks = getWeeks(WEEK_COUNT);
  const [isEditing, setIsEditing] = useState(false);
  const [weekIndex, setWeekIndex] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<BookableSlot | null>(null);
  const [bookingDayKey, setBookingDayKey] = useState<string | null>(null);
  const [daySlots, setDaySlots] = useState<
    { startTime: Date; endTime: Date }[]
  >([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [draft, setDraft] = useState<{ [key: string]: DayAvailability }>(() => {
    const initial: { [key: string]: DayAvailability } = {};
    for (const entry of existingAvailability) {
      initial[entry.workingDay] = {
        isAvailable: true,
        startTime: entry.startTime,
        endTime: entry.endTime,
      };
    }
    return initial;
  });

  const toIso = (date: Date) => date.toISOString().slice(0, 10);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const updateDay = (date: Date, patch: Partial<DayAvailability>) => {
    const key = toIso(date);
    setDraft((prev) => ({
      ...prev,
      [key]: {
        isAvailable: prev[key]?.isAvailable ?? false,
        startTime: prev[key]?.startTime ?? "08:00",
        endTime: prev[key]?.endTime ?? "16:00",
        ...patch,
      },
    }));
  };

  const handleSave = async () => {
    for (const day of weeks[weekIndex]) {
      const key = toIso(day.date);
      const entry = draft[key];
      if (entry?.isAvailable) {
        await onSaveDay?.(teacherId, day.date, entry, timeZone);
      }
    }
    setIsEditing(false);
  };

  const handleBookClick = async (key: string) => {
    setBookingDayKey(key);
    setSelectedSlot(null);
    setLoadingSlots(true);
    const slots = await onFetchSlots(key, teacherId);
    setDaySlots(slots);
    setLoadingSlots(false);
  };

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight text-black">
          Availability
        </h2>
        {isOwnProfile && !isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-xs cursor-pointer font-medium text-sky-700 underline underline-offset-2"
          >
            Edit
          </button>
        )}
      </div>

      <div className="mb-4 flex gap-2">
        {Array.from({ length: WEEK_COUNT }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setWeekIndex(i)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              weekIndex === i
                ? "bg-black text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
            }`}
          >
            Week {i + 1}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {weeks[weekIndex].map((day) => {
          const key = toIso(day.date);
          const entry = draft[key];
          const isAvailable = entry?.isAvailable ?? false;

          return (
            <div
              key={key}
              className="flex flex-col gap-2 rounded-lg border border-zinc-100 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                {isEditing && isOwnProfile && (
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) =>
                      updateDay(day.date, { isAvailable: e.target.checked })
                    }
                    className="h-4 w-4 accent-black"
                  />
                )}
                <div>
                  <p className="text-sm font-medium text-black">{day.label}</p>
                  <p className="text-xs text-zinc-500">{day.dateLabel}</p>
                </div>
              </div>

              {isAvailable ? (
                isEditing && isOwnProfile ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={entry.startTime}
                      onChange={(e) =>
                        updateDay(day.date, { startTime: e.target.value })
                      }
                      className="h-9 w-28 border-zinc-300 focus-visible:ring-sky-500"
                    />
                    <span className="text-zinc-400">–</span>
                    <Input
                      type="time"
                      value={entry.endTime}
                      onChange={(e) =>
                        updateDay(day.date, { endTime: e.target.value })
                      }
                      className="h-9 w-28 border-zinc-300 focus-visible:ring-sky-500"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-zinc-600">
                      {entry.startTime} – {entry.endTime}
                    </span>
                    {!isOwnProfile && canBook && (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleBookClick(key)}
                        className="bg-black text-white hover:bg-zinc-800"
                      >
                        Book
                      </Button>
                    )}
                  </div>
                )
              ) : (
                <span className="text-sm text-zinc-400">Not available</span>
              )}
            </div>
          );
        })}
      </div>

      {isEditing && isOwnProfile && (
        <div className="mt-4 flex gap-2">
          <Button type="button" size="sm" onClick={handleSave}>
            Save week
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setIsEditing(false)}
          >
            Cancel
          </Button>
        </div>
      )}

      <BookSessionDialog
        open={bookingDayKey !== null}
        onOpenChange={(open) => !open && setBookingDayKey(null)}
        teacherId={teacherId}
        teacherName={teacherName}
        price30={price30}
        price60={price60}
        dayLabel={bookingDayKey ?? ""}
        freeRanges={daySlots}
        loading={loadingSlots}
        selectedSlot={selectedSlot}
        onSelectSlot={setSelectedSlot}
        onConfirmBooking={onConfirmBooking}
      />
    </section>
  );
};

export default TeacherAvailabilityEditor;
