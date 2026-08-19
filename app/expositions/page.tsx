import { createClient } from "@/lib/supabase/server";
import { todayISO } from "@/lib/dates";
import ExhibitionLabel from "@/components/ExhibitionLabel";
import type { ExhibitionWithArtist } from "@/lib/types";

export const revalidate = 0;

export default async function ExpositionsPage() {
  const supabase = createClient();
  const today = todayISO();

  const { data: exhibitions } = await supabase
    .from("exhibitions")
    .select("*, artists(*)")
    .gte("week_end", today)
    .order("week_start", { ascending: true })
    .returns<ExhibitionWithArtist[]>();

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <h1 className="font-display italic text-4xl sm:text-5xl mb-3">Expositions</h1>
      <p className="text-ink/60 mb-14 max-w-xl">
        Le calendrier complet des expositions à venir. Cliquez sur un nom pour découvrir
        l'artiste.
      </p>

      {!exhibitions || exhibitions.length === 0 ? (
        <p className="text-ink/50">Aucune exposition programmée pour le moment.</p>
      ) : (
        <ol className="space-y-10">
          {exhibitions.map((ex) => (
            <li key={ex.id}>
              <ExhibitionLabel
                artistName={ex.artists.name}
                artistSlug={ex.artists.slug}
                weekStart={ex.week_start}
                weekEnd={ex.week_end}
                title={ex.title}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
