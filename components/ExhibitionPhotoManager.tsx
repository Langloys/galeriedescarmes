"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { publicPhotoUrl } from "@/lib/storage";
import type { ExhibitionPhoto } from "@/lib/types";
import Image from "next/image";

export default function ExhibitionPhotoManager({
  artistId,
  exhibitionId,
  photos,
}: {
  artistId: string;
  exhibitionId: string;
  photos: ExhibitionPhoto[];
}) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    const supabase = createClient();

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split(".").pop();
      const path = `${artistId}/${exhibitionId}/${Date.now()}-${i}.${ext}`;
      const { error } = await supabase.storage.from("photos").upload(path, file);
      if (!error) {
        await supabase.from("exhibition_photos").insert({
          exhibition_id: exhibitionId,
          storage_path: path,
          position: photos.length + i,
        });
      }
    }
    setUploading(false);
    router.refresh();
  }

  async function handleDelete(photo: ExhibitionPhoto) {
    const supabase = createClient();
    await supabase.storage.from("photos").remove([photo.storage_path]);
    await supabase.from("exhibition_photos").delete().eq("id", photo.id);
    router.refresh();
  }

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-3">
        {photos.map((photo) => {
          const url = publicPhotoUrl(photo.storage_path)!;
          return (
            <div key={photo.id} className="relative aspect-square bg-line rounded-sm overflow-hidden group">
              <Image src={url} alt="" fill className="object-cover" />
              <button
                type="button"
                onClick={() => handleDelete(photo)}
                className="absolute inset-0 bg-ink/60 text-wall text-xs font-mono uppercase opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                Supprimer
              </button>
            </div>
          );
        })}
      </div>
      <label className="inline-block font-mono text-xs uppercase tracking-label cursor-pointer border border-line px-3 py-2 rounded-sm hover:border-patina">
        {uploading ? "Envoi…" : "Ajouter des photos"}
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleUpload}
        />
      </label>
    </div>
  );
}
