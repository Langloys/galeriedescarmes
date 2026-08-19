export type Artist = {
  id: string;
  user_id: string;
  slug: string;
  name: string;
  bio: string | null;
  website: string | null;
  instagram: string | null;
  avatar_path: string | null;
  created_at: string;
  updated_at: string;
};

export type Exhibition = {
  id: string;
  artist_id: string;
  week_start: string; // date ISO (YYYY-MM-DD)
  week_end: string;
  title: string | null;
  description: string | null;
  created_at: string;
};

export type ExhibitionPhoto = {
  id: string;
  exhibition_id: string;
  storage_path: string;
  position: number;
  created_at: string;
};

export type ExhibitionWithArtist = Exhibition & { artists: Artist };
