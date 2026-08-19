"use client";

import { useMemo, useState } from "react";
import { nextWeeks, formatWeekRange, weekNumber } from "@/lib/dates";

export default function WeekPicker({
  bookedWeekStarts,
  onConfirm,
  isSubmitting,
}: {
  bookedWeekStarts: string[];
  onConfirm: (week: { start: string; end: string }) => void;
  isSubmitting?: boolean;
}) {
  const weeks = useMemo(() => nextWeeks(26), []);
  const booked = useMemo(() => new Set(bookedWeekStarts), [bookedWeekStarts]);
  const [selected, setSelected] = useState<string | null>(null);

  const selectedWeek = weeks.find((w) => w.start === selected);

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-80 overflow-y-auto pr-1">
        {weeks.map((w) => {
          const isBooked = booked.has(w.start);
          const isSelected = selected === w.start;
          return (
            <button
              key={w.start}
              type="button"
              disabled={isBooked}
              onClick={() => setSelected(w.start)}
              className={`text-left border rounded-sm px-3 py-2 font-mono text-[0.7rem] transition-colors
                ${isBooked ? "border-line text-ink/30 cursor-not-allowed line-through" : "border-line hover:border-patina"}
                ${isSelected ? "border-patina bg-patina/10" : ""}`}
            >
              <span className="block uppercase tracking-label text-[0.62rem] text-ink/50">
                Sem. {weekNumber(w.start)}
              </span>
              {formatWeekRange(w.start, w.end)}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!selectedWeek || isSubmitting}
        onClick={() => selectedWeek && onConfirm(selectedWeek)}
        className="mt-4 font-mono text-xs uppercase tracking-label border border-ink px-4 py-2 rounded-sm hover:bg-ink hover:text-wall transition-colors disabled:opacity-30 disabled:pointer-events-none"
      >
        {isSubmitting ? "Réservation en cours…" : "Réserver cette semaine"}
      </button>
    </div>
  );
}
