"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import WeekPicker from "@/components/WeekPicker";

export default function BookingSection({
  artistId,
  bookedWeekStarts,
}: {
  artistId: string;
  bookedWeekStarts: string[];
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm(week: { start: string; end: string }) {
    setSubmitting(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.from("exhibitions").insert({
      artist_id: artistId,
      week_start: week.start,
      week_end: week.end,
    });
    if (error) {
      setError(
        error.code === "23P01"
          ? "Cette semaine vient d'être réservée par quelqu'un d'autre, choisissez-en une autre."
          : `Erreur : ${error.message} (code ${error.code ?? "inconnu"})`
      );
    } else {
      router.refresh();
    }
    setSubmitting(false);
  }

  return (
    <div>
      <WeekPicker
        bookedWeekStarts={bookedWeekStarts}
        onConfirm={handleConfirm}
        isSubmitting={submitting}
      />
      {error && <p className="text-label text-sm mt-3">{error}</p>}
    </div>
  );
}
