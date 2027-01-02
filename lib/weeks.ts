export type WeekDay = {
  date: Date;
  label: string;
  dateLabel: string;
};

export function getWeeks(count: number): WeekDay[][] {
  const weeks: WeekDay[][] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let w = 0; w < count; w++) {
    const week: WeekDay[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() + w * 7 + d);
      week.push({
        date,
        label: date.toLocaleDateString(undefined, { weekday: "short" }),
        dateLabel: date.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
      });
    }
    weeks.push(week);
  }
  return weeks;
}

export function splitIntoBookableSlots(
  freeRanges: { startTime: Date; endTime: Date }[],
  durationMinutes: 30 | 60,
): { startTime: Date; endTime: Date }[] {
  const slots: { startTime: Date; endTime: Date }[] = [];
  const durationMs = durationMinutes * 60 * 1000;

  for (const range of freeRanges) {
    let cursor = range.startTime.getTime();
    const rangeEndMs = range.endTime.getTime();

    while (cursor + durationMs <= rangeEndMs) {
      const slotStart = new Date(cursor);
      const slotEnd = new Date(cursor + durationMs);

      slots.push({ startTime: slotStart, endTime: slotEnd });

      cursor += durationMs;
    }
  }

  return slots;
}
