"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

type AvailableSlot = {
  date: string;
  startTime: string;
  endTime: string;
};

type BookSessionDialogProps = {
  teacherId: string;
  teacherName: string;
  price30: string;
  price60: string;
  availableSlots: AvailableSlot[];
  onConfirmBooking?: (
    teacherId: string,
    slot: AvailableSlot,
    duration: 30 | 60,
  ) => void | Promise<void>;
};

export function BookSessionDialog({
  teacherId,
  teacherName,
  price30,
  price60,
  availableSlots,
  onConfirmBooking,
}: BookSessionDialogProps) {
  const [duration, setDuration] = useState<30 | 60>(30);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = async () => {};

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-fit bg-black text-white hover:bg-zinc-800">
          Book a session
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Book a session with {teacherName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDuration(30)}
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
              onClick={() => setDuration(60)}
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
            {availableSlots.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-400">
                No open slots in the next 4 weeks.
              </p>
            ) : (
              availableSlots.map((slot, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {}}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-sm 
                    // selectedSlot === slot
                    //   ? "border-black bg-sky-50"
                    //   : "border-zinc-200 hover:bg-zinc-50"
                  `}
                >
                  <span className="font-medium text-black">{slot.date}</span>
                  <span className="ml-2 text-zinc-500">
                    {slot.startTime}–{slot.endTime}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            disabled={isConfirming}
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
