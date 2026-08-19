import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/dates";
import ExhibitionLabel from "@/components/ExhibitionLabel";
import PhotoGrid from "@/components/PhotoGrid";
import { publicPhotoUrl } from "@/lib/storage";
import Link from "next/link";
import type { ExhibitionWithArtist, ExhibitionPhoto } from "@/lib/types";

export const revalidate = 0;

async function getCurrentAndNext() {
  const supabase = createClient();
  const today = todayISO();

  const { data: current } = await supabase
    .from("exhibitions")
    .select("*, artists(*)")
    .lte("week_start", today)
    .gte("week_end", today)
    .maybeSingle<ExhibitionWithArtist>();

  const { data: next } = await supabase
    .from("exhibitions")
    .select("*, artists(*)")
    .gt("week_start", today)
    .order("week_start", { ascending: true })
    .limit(1)
    .maybeSingle<ExhibitionWithArtist>();

  let currentPhotos: ExhibitionPhoto[] = [];
  if (current) {
    const { data } = await supabase
      .from("exhibition_photos")
      .select("*")
      .eq("exhibition_id", current.id)
      .order("position", { ascending: true });
    currentPhotos = data ?? [];
  }

  return { current, next, currentPhotos };
}

export default async function HomePage() {
  const { current, next, currentPhotos } = await getCurrentAndNext();

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <p className="font-mono text-xs uppercase tracking-label text-patina mb-3">
        Un artiste, une semaine
      </p>
      <h1 className="font-display italic text-4xl sm:text-6xl leading-[1.05] max-w-2xl mb-16">
        Une galerie qui change de visage chaque lundi.
      </h1>

      <section className="mb-20">
        <h2 className="font-mono text-xs uppercase tracking-label text-ink/50 mb-4">
          En ce moment
        </h2>
        {current ? (
          <div>
            <ExhibitionLabel
              artistName={current.artists.name}
              artistSlug={current.artists.slug}
              weekStart={current.week_start}
              weekEnd={current.week_end}
              title={current.title}
              size="lg"
            />
            <div className="mt-8">
              <PhotoGrid
                photos={currentPhotos.map((p) => ({
                  id: p.id,
                  url: publicPhotoUrl(p.storage_path)!,
                }))}
              />
            </div>
          </div>
        ) : (
          <p className="text-ink/50">Aucune exposition en cours actuellement.</p>
        )}
      </section>

      <div className="cimaise mb-16" />

      <section>
        <h2 className="font-mono text-xs uppercase tracking-label text-ink/50 mb-4">
          La suivante
        </h2>
        {next ? (
          <ExhibitionLabel
            artistName={next.artists.name}
            artistSlug={next.artists.slug}
            weekStart={next.week_start}
            weekEnd={next.week_end}
            title={next.title}
            size="md"
          />
        ) : (
          <p className="text-ink/50">Aucune prochaine exposition programmée.</p>
        )}
        <Link
          href="/expositions"
          className="inline-block mt-8 font-mono text-xs uppercase tracking-label border border-ink px-4 py-2 rounded-sm hover:bg-ink hover:text-wall transition-colors"
        >
          Voir toutes les expositions à venir
        </Link>
      </section>
    </div>
  );
}
