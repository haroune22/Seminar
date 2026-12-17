import { WEEK_COUNT } from "@/lib/data";
import { getWeeks } from "@/lib/weeks";
import React from "react";

type DayAvailability = {
  isAvailable: boolean;
  startTime: string;
  endTime: string;
};

type ExistingAvailability = {
  workingDay: string;
  startTime: string;
  endTime: string;
};

type TeacherAvailabilityEditorProps = {
  teacherId: string;
  existingAvailability: ExistingAvailability[];
  isOwnProfile: boolean;
  onSaveDay?: (
    teacherId: string,
    date: Date,
    data: DayAvailability,
  ) => void | Promise<void>;
};
const TeacherAvailabilityEditor = ({
  existingAvailability,
  isOwnProfile,
  teacherId,
  onSaveDay,
}: TeacherAvailabilityEditorProps) => {
  const weeks = getWeeks(WEEK_COUNT);
  console.log(weeks);
  return <div>TeacherAvailabilityEditor</div>;
};

export default TeacherAvailabilityEditor;
