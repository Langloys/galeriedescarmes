-- ============================================================
-- SCHÉMA « LA GALERIE »
-- À copier-coller en une fois dans Supabase > SQL Editor > New query,
-- puis cliquer sur "Run". Peut être exécuté une seule fois.
-- ============================================================

-- Nécessaire pour empêcher deux artistes de réserver des semaines
-- qui se chevauchent (contrainte "exclude" ci-dessous).
create extension if not exists btree_gist;

-- ------------------------------------------------------------
-- TABLES
-- ------------------------------------------------------------

create table public.artists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  slug text unique not null,
  name text not null,
  bio text,
  website text,
  instagram text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exhibitions (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  week_start date not null,
  week_end date not null,
  title text,
  description text,
  created_at timestamptz not null default now(),
  constraint week_order check (week_end > week_start),
  -- Empêche, au niveau base de données, que deux expositions se chevauchent.
  -- C'est la vraie garantie anti-double-réservation, pas juste une vérif côté app.
  constraint no_overlapping_weeks exclude using gist (
    daterange(week_start, week_end, '[]') with &&
  )
);

create table public.exhibition_photos (
  id uuid primary key default gen_random_uuid(),
  exhibition_id uuid not null references public.exhibitions(id) on delete cascade,
  storage_path text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

-- Table optionnelle pour un ou plusieurs administrateurs (toi).
-- Sert uniquement à la modération (ex: supprimer une fiche abusive).
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create index on public.exhibitions (artist_id);
create index on public.exhibition_photos (exhibition_id);

-- ------------------------------------------------------------
-- ROW LEVEL SECURITY
-- Tant que RLS est activé sans policy, personne (à part le rôle
-- "service_role" que l'app n'utilise jamais côté client) ne peut
-- rien lire ni écrire. On ouvre ensuite exactement ce qu'il faut.
-- ------------------------------------------------------------

alter table public.artists enable row level security;
alter table public.exhibitions enable row level security;
alter table public.exhibition_photos enable row level security;
alter table public.admins enable row level security;

-- --- artists ---------------------------------------------------

create policy "Lecture publique des fiches artistes"
  on public.artists for select
  using (true);

create policy "Un artiste crée sa propre fiche"
  on public.artists for insert
  with check (auth.uid() = user_id);

create policy "Un artiste modifie sa propre fiche"
  on public.artists for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Seul un admin peut supprimer une fiche"
  on public.artists for delete
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- --- exhibitions -------------------------------------------------

create policy "Lecture publique des expositions"
  on public.exhibitions for select
  using (true);

create policy "Un artiste réserve une semaine future pour lui-même"
  on public.exhibitions for insert
  with check (
    week_start > current_date
    and exists (
      select 1 from public.artists ar
      where ar.id = artist_id and ar.user_id = auth.uid()
    )
  );

create policy "Un artiste modifie sa propre exposition future"
  on public.exhibitions for update
  using (
    week_start > current_date
    and exists (
      select 1 from public.artists ar
      where ar.id = artist_id and ar.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.artists ar
      where ar.id = artist_id and ar.user_id = auth.uid()
    )
  );

create policy "Un artiste annule sa propre exposition future"
  on public.exhibitions for delete
  using (
    week_start > current_date
    and exists (
      select 1 from public.artists ar
      where ar.id = artist_id and ar.user_id = auth.uid()
    )
  );

create policy "Un admin gère toutes les expositions"
  on public.exhibitions for all
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- --- exhibition_photos --------------------------------------------

create policy "Lecture publique des photos d'exposition"
  on public.exhibition_photos for select
  using (true);

create policy "Un artiste gère les photos de ses propres expositions"
  on public.exhibition_photos for all
  using (
    exists (
      select 1 from public.exhibitions ex
      join public.artists ar on ar.id = ex.artist_id
      where ex.id = exhibition_id and ar.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.exhibitions ex
      join public.artists ar on ar.id = ex.artist_id
      where ex.id = exhibition_id and ar.user_id = auth.uid()
    )
  );

-- --- admins ----------------------------------------------------

create policy "Un admin peut voir la liste des admins"
  on public.admins for select
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- ------------------------------------------------------------
-- STORAGE (photos)
-- Crée un bucket public en lecture, mais où chaque artiste ne peut
-- écrire que dans son propre dossier ({artist_id}/...).
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

create policy "Lecture publique des photos (storage)"
  on storage.objects for select
  using (bucket_id = 'photos');

create policy "Un artiste envoie des photos dans son propre dossier"
  on storage.objects for insert
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (
      select id::text from public.artists where user_id = auth.uid()
    )
  );

create policy "Un artiste met à jour ses propres photos"
  on storage.objects for update
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (
      select id::text from public.artists where user_id = auth.uid()
    )
  );

create policy "Un artiste supprime ses propres photos"
  on storage.objects for delete
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (
      select id::text from public.artists where user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- POUR TE DONNER LES DROITS ADMIN (modération)
-- Une fois que tu t'es connecté une première fois sur le site
-- avec ton propre email (via /espace-artiste), récupère ton user_id
-- dans Authentication > Users, puis lance :
--
--   insert into public.admins (user_id) values ('COLLE-TON-USER-ID-ICI');
-- ------------------------------------------------------------
