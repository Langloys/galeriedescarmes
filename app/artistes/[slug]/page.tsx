import { createClient } from "@/lib/supabase/server";
import { todayISO, formatWeekRange, weekNumber } from "@/lib/dates";
import { publicPhotoUrl } from "@/lib/storage";
import PhotoGrid from "@/components/PhotoGrid";
import { notFound } from "next/navigation";
import type { Artist, Exhibition, ExhibitionPhoto } from "@/lib/types";
import Image from "next/image";

export const revalidate = 0;

export default async function ArtistPage({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const today = todayISO();

  const { data: artist } = await supabase
    .from("artists")
    .select("*")
    .eq("slug", params.slug)
    .maybeSingle<Artist>();

  if (!artist) notFound();

  const { data: upcoming } = await supabase
    .from("exhibitions")
    .select("*")
    .eq("artist_id", artist.id)
    .gt("week_start", today)
    .order("week_start", { ascending: true })
    .returns<Exhibition[]>();

  const { data: past } = await supabase
    .from("exhibitions")
    .select("*")
    .eq("artist_id", artist.id)
    .lt("week_end", today)
    .order("week_start", { ascending: false })
    .returns<Exhibition[]>();

  const pastIds = (past ?? []).map((e) => e.id);
  let photosByExhibition: Record<string, ExhibitionPhoto[]> = {};
  if (pastIds.length > 0) {
    const { data: photos } = await supabase
      .from("exhibition_photos")
      .select("*")
      .in("exhibition_id", pastIds)
      .order("position", { ascending: true });
    photosByExhibition = (photos ?? []).reduce((acc, p) => {
      (acc[p.exhibition_id] ||= []).push(p);
      return acc;
    }, {} as Record<string, ExhibitionPhoto[]>);
  }

  const avatarUrl = publicPhotoUrl(artist.avatar_path);

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <div className="flex items-start gap-6 mb-10">
        {avatarUrl && (
          <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-line shrink-0">
            <Image src={avatarUrl} alt={artist.name} fill className="object-cover" />
          </div>
        )}
        <div>
          <h1 className="font-display italic text-4xl sm:text-5xl">{artist.name}</h1>
          <div className="flex gap-4 mt-3 font-mono text-xs uppercase tracking-label text-patina">
            {artist.website && (
              <a href={artist.website} target="_blank" rel="noreferrer" className="hover:underline">
                Site
              </a>
            )}
            {artist.instagram && (
              <a
                href={`https://instagram.com/${artist.instagram.replace("@", "")}`}
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                Instagram
              </a>
            )}
          </div>
        </div>
      </div>

      {artist.bio && <p className="text-ink/80 leading-relaxed mb-16 whitespace-pre-line">{artist.bio}</p>}

      {upcoming && upcoming.length > 0 && (
        <section className="mb-16">
          <h2 className="font-mono text-xs uppercase tracking-label text-ink/50 mb-5">
            Prochaine(s) exposition(s)
          </h2>
          <ul className="space-y-4">
            {upcoming.map((ex) => (
              <li key={ex.id} className="cartel">
                <p className="cartel-eyebrow">
                  Semaine {weekNumber(ex.week_start)} — {formatWeekRange(ex.week_start, ex.week_end)}
                </p>
                {ex.title && <p className="mt-1">{ex.title}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-mono text-xs uppercase tracking-label text-ink/50 mb-5">
          Expositions précédentes
        </h2>
        {!past || past.length === 0 ? (
          <p className="text-ink/40">Pas encore d'exposition passée.</p>
        ) : (
          <div className="space-y-14">
            {past.map((ex) => (
              <div key={ex.id}>
                <p className="cartel-eyebrow mb-3">
                  Semaine {weekNumber(ex.week_start)} — {formatWeekRange(ex.week_start, ex.week_end)}
                </p>
                <PhotoGrid
                  photos={(photosByExhibition[ex.id] ?? []).map((p) => ({
                    id: p.id,
                    url: publicPhotoUrl(p.storage_path)!,
                  }))}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
