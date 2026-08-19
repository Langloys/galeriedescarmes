"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { publicPhotoUrl } from "@/lib/storage";
import type { Artist } from "@/lib/types";
import Image from "next/image";

function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function ProfileForm({
  userId,
  artist,
}: {
  userId: string;
  artist: Artist | null;
}) {
  const router = useRouter();
  const [name, setName] = useState(artist?.name ?? "");
  const [bio, setBio] = useState(artist?.bio ?? "");
  const [website, setWebsite] = useState(artist?.website ?? "");
  const [instagram, setInstagram] = useState(artist?.instagram ?? "");
  const [avatarPath, setAvatarPath] = useState(artist?.avatar_path ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !artist) return;
    setUploading(true);
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `${artist.id}/avatar/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("photos").upload(path, file, {
      upsert: true,
    });
    if (!error) {
      await supabase.from("artists").update({ avatar_path: path }).eq("id", artist.id);
      setAvatarPath(path);
    }
    setUploading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const supabase = createClient();

    if (artist) {
      const { error } = await supabase
        .from("artists")
        .update({ name, bio, website, instagram, updated_at: new Date().toISOString() })
        .eq("id", artist.id);
      setMessage(error ? "Erreur lors de l'enregistrement." : "Fiche mise à jour.");
    } else {
      let slug = slugify(name);
      let attempt = 0;
      // Réessaie avec un suffixe si le slug est déjà pris.
      // (la contrainte unique en base est le vrai garde-fou)
      while (attempt < 5) {
        const candidate = attempt === 0 ? slug : `${slug}-${attempt}`;
        const { error } = await supabase.from("artists").insert({
          user_id: userId,
          slug: candidate,
          name,
          bio,
          website,
          instagram,
        });
        if (!error) {
          router.refresh();
          setSaving(false);
          return;
        }
        if (error.code !== "23505") {
          setMessage("Erreur lors de la création de la fiche.");
          setSaving(false);
          return;
        }
        attempt++;
      }
      setMessage("Impossible de créer un identifiant unique, contactez la galerie.");
    }
    router.refresh();
    setSaving(false);
  }

  const avatarUrl = publicPhotoUrl(avatarPath);

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      {artist && (
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-line shrink-0">
            {avatarUrl && (
              <Image src={avatarUrl} alt="" fill className="object-cover" />
            )}
          </div>
          <label className="font-mono text-xs uppercase tracking-label cursor-pointer border border-line px-3 py-2 rounded-sm hover:border-patina">
            {uploading ? "Envoi…" : "Changer la photo"}
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </label>
        </div>
      )}

      <div>
        <label className="block font-mono text-xs uppercase tracking-label text-ink/50 mb-1">
          Nom d'artiste
        </label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-line rounded-sm px-3 py-2 bg-transparent focus:border-patina outline-none"
        />
      </div>

      <div>
        <label className="block font-mono text-xs uppercase tracking-label text-ink/50 mb-1">
          Biographie
        </label>
        <textarea
          value={bio ?? ""}
          onChange={(e) => setBio(e.target.value)}
          rows={5}
          className="w-full border border-line rounded-sm px-3 py-2 bg-transparent focus:border-patina outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-mono text-xs uppercase tracking-label text-ink/50 mb-1">
            Site web
          </label>
          <input
            value={website ?? ""}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://…"
            className="w-full border border-line rounded-sm px-3 py-2 bg-transparent focus:border-patina outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-xs uppercase tracking-label text-ink/50 mb-1">
            Instagram
          </label>
          <input
            value={instagram ?? ""}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="@pseudo"
            className="w-full border border-line rounded-sm px-3 py-2 bg-transparent focus:border-patina outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="font-mono text-xs uppercase tracking-label border border-ink px-5 py-3 rounded-sm hover:bg-ink hover:text-wall transition-colors disabled:opacity-40"
      >
        {saving ? "Enregistrement…" : artist ? "Mettre à jour ma fiche" : "Créer ma fiche"}
      </button>
      {message && <p className="text-sm text-ink/60">{message}</p>}
    </form>
  );
}
