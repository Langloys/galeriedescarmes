import Link from "next/link";
import { formatWeekRange, weekNumber } from "@/lib/dates";

export default function ExhibitionLabel({
  artistName,
  artistSlug,
  weekStart,
  weekEnd,
  title,
  size = "md",
}: {
  artistName: string;
  artistSlug: string;
  weekStart: string;
  weekEnd: string;
  title?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const nameSize =
    size === "lg" ? "text-4xl sm:text-5xl" : size === "md" ? "text-2xl sm:text-3xl" : "text-lg";

  return (
    <div className="cartel">
      <p className="cartel-eyebrow">
        Semaine {weekNumber(weekStart)} — {formatWeekRange(weekStart, weekEnd)}
      </p>
      <Link
        href={`/artistes/${artistSlug}`}
        className={`font-display italic ${nameSize} block mt-1 text-ink hover:text-patina transition-colors`}
      >
        {artistName}
      </Link>
      {title && <p className="text-ink/70 mt-1">{title}</p>}
    </div>
  );
}
