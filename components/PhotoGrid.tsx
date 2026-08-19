import Image from "next/image";

export type Photo = { id: string; url: string; alt?: string };

export default function PhotoGrid({ photos }: { photos: Photo[] }) {
  if (photos.length === 0) {
    return (
      <p className="font-mono text-xs uppercase tracking-label text-ink/40 py-6">
        Aucune photo pour le moment
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {photos.map((photo) => (
        <div
          key={photo.id}
          className="relative aspect-[4/5] bg-line overflow-hidden rounded-sm"
        >
          <Image
            src={photo.url}
            alt={photo.alt ?? ""}
            fill
            sizes="(max-width: 640px) 50vw, 33vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}
