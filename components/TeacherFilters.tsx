"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { subjects } from "@/lib/data";

export function TeacherFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [subject, setSubject] = useState(searchParams.get("subject") ?? "all");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (subject !== "all") params.set("subject", subject);
    if (maxPrice) params.set("maxPrice", maxPrice);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by teacher name..."
        className="h-11 border-zinc-300 focus-visible:ring-sky-500 sm:flex-1"
      />

      <Select value={subject} onValueChange={setSubject}>
        <SelectTrigger className="h-2 w-full border-zinc-300 focus:ring-sky-500 sm:w-48">
          <SelectValue placeholder="Subject" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All subjects</SelectItem>
          {subjects.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Input
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
        type="number"
        min="0"
        placeholder="Max price (30 min)"
        className="h-11 w-full border-zinc-300 focus-visible:ring-sky-500 sm:w-40"
      />

      <Button
        type="button"
        onClick={applyFilters}
        className="h-11 bg-blue-700 cursor-pointer w-20 text-white hover:bg-blue-600"
      >
        Search
      </Button>
    </div>
  );
}
