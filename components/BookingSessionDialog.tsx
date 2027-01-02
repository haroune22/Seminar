"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { splitIntoBookableSlots } from "@/lib/weeks";

type FreeRange = { startTime: Date; endTime: Date };
export type BookableSlot = { startTime: Date; endTime: Date };

type BookSessionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacherId: string;
  teacherName: string;
  price30: string;
  price60: string;
  dayLabel: string;
  freeRanges: FreeRange[];
  loading: boolean;
  selectedSlot: BookableSlot | null;
  onSelectSlot: (slot: BookableSlot | null) => void;
  onConfirmBooking?: (
    teacherId: string,
    slot: BookableSlot,
    duration: 30 | 60,
    dayLabel: string,
  ) => void | Promise<void>;
};

export function BookSessionDialog({
  open,
  onOpenChange,
  teacherId,
  teacherName,
  price30,
  price60,
  dayLabel,
  freeRanges,
  loading,
  selectedSlot,
  onSelectSlot,
  onConfirmBooking,
}: BookSessionDialogProps) {
  const [duration, setDuration] = useState<30 | 60>(30);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleDurationChange = (newDuration: 30 | 60) => {
    setDuration(newDuration);
    onSelectSlot(null);
  };

  const bookableSlots: BookableSlot[] = splitIntoBookableSlots(
    freeRanges,
    duration,
  );
  const handleConfirm = async () => {
    if (!selectedSlot) return;
    setIsConfirming(true);
    await onConfirmBooking?.(teacherId, selectedSlot, duration, dayLabel);
    setIsConfirming(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Book a session with {teacherName} — {dayLabel}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleDurationChange(30)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                duration === 30
                  ? "border-black bg-black text-white"
                  : "border-zinc-300 text-zinc-600"
              }`}
            >
              30 min · ${price30}
            </button>
            <button
              type="button"
              onClick={() => handleDurationChange(60)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                duration === 60
                  ? "border-black bg-black text-white"
                  : "border-zinc-300 text-zinc-600"
              }`}
            >
              60 min · ${price60}
            </button>
          </div>

          <div className="max-h-64 space-y-2 overflow-y-auto">
            {loading ? (
              <p className="py-6 text-center text-sm text-zinc-400">
                Loading available times...
              </p>
            ) : bookableSlots.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-400">
                No open {duration}-minute slots on this day.
              </p>
            ) : (
              bookableSlots.map((slot, i) => {
                const isSelected =
                  selectedSlot?.startTime.getTime() ===
                  slot.startTime.getTime();
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onSelectSlot(slot)}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${
                      isSelected
                        ? "border-black bg-sky-50"
                        : "border-zinc-200 hover:bg-zinc-50"
                    }`}
                  >
                    <span className="font-medium text-black">
                      {slot.startTime.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="ml-2 text-zinc-500">
                      –{" "}
                      {slot.endTime.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            disabled={!selectedSlot || isConfirming}
            onClick={handleConfirm}
            className="w-full bg-black text-white hover:bg-zinc-800"
          >
            {isConfirming ? "Booking..." : "Confirm booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
