import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { todayISO, formatWeekRange, weekNumber } from "@/lib/dates";
import ProfileForm from "@/components/ProfileForm";
import BookingSection from "@/components/BookingSection";
import ExhibitionPhotoManager from "@/components/ExhibitionPhotoManager";
import LogoutButton from "@/components/LogoutButton";
import type { Artist, Exhibition, ExhibitionPhoto } from "@/lib/types";

export const revalidate = 0;

export default async function DashboardPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/espace-artiste");

  const { data: artist } = await supabase
    .from("artists")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle<Artist>();

  // Pas encore de fiche : on ne montre que le formulaire de création.
  if (!artist) {
    return (
      <div className="max-w-lg mx-auto px-5 sm:px-8 py-16">
        <div className="flex justify-between items-start mb-10">
          <h1 className="font-display italic text-3xl">Créer ma fiche artiste</h1>
          <LogoutButton />
        </div>
        <ProfileForm userId={user.id} artist={null} />
      </div>
    );
  }

  const today = todayISO();

  const { data: exhibitions } = await supabase
    .from("exhibitions")
    .select("*")
    .eq("artist_id", artist.id)
    .order("week_start", { ascending: false })
    .returns<Exhibition[]>();

  const { data: allBooked } = await supabase
    .from("exhibitions")
    .select("week_start")
    .gt("week_start", today);

  const bookedWeekStarts = (allBooked ?? []).map((e) => e.week_start);

  const exhibitionIds = (exhibitions ?? []).map((e) => e.id);
  let photosByExhibition: Record<string, ExhibitionPhoto[]> = {};
  if (exhibitionIds.length > 0) {
    const { data: photos } = await supabase
      .from("exhibition_photos")
      .select("*")
      .in("exhibition_id", exhibitionIds)
      .order("position", { ascending: true });
    photosByExhibition = (photos ?? []).reduce((acc, p) => {
      (acc[p.exhibition_id] ||= []).push(p);
      return acc;
    }, {} as Record<string, ExhibitionPhoto[]>);
  }

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-20">
      <div className="flex justify-between items-start">
        <h1 className="font-display italic text-4xl">Bonjour, {artist.name}</h1>
        <LogoutButton />
      </div>

      <section>
        <h2 className="font-mono text-xs uppercase tracking-label text-ink/50 mb-5">
          Ma fiche
        </h2>
        <ProfileForm userId={user.id} artist={artist} />
      </section>

      <div className="cimaise" />

      <section>
        <h2 className="font-mono text-xs uppercase tracking-label text-ink/50 mb-5">
          Réserver une semaine d'exposition
        </h2>
        <BookingSection artistId={artist.id} bookedWeekStarts={bookedWeekStarts} />
      </section>

      <div className="cimaise" />

      <section>
        <h2 className="font-mono text-xs uppercase tracking-label text-ink/50 mb-5">
          Mes expositions
        </h2>
        {!exhibitions || exhibitions.length === 0 ? (
          <p className="text-ink/40">Aucune exposition réservée pour l'instant.</p>
        ) : (
          <div className="space-y-10">
            {exhibitions.map((ex) => (
              <div key={ex.id} className="cartel">
                <p className="cartel-eyebrow">
                  Semaine {weekNumber(ex.week_start)} — {formatWeekRange(ex.week_start, ex.week_end)}
                  {ex.week_start > today && " · à venir"}
                </p>
                <div className="mt-4">
                  <ExhibitionPhotoManager
                    artistId={artist.id}
                    exhibitionId={ex.id}
                    photos={photosByExhibition[ex.id] ?? []}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
