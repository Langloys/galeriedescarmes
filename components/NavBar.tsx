import Link from "next/link";

export default function NavBar() {
  return (
    <header className="border-b border-line bg-wall/95 backdrop-blur sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="font-display italic text-xl tracking-tight text-ink"
        >
          La Galerie
        </Link>
        <nav className="flex items-center gap-6 font-mono text-[0.72rem] uppercase tracking-label">
          <Link href="/expositions" className="hover:text-patina transition-colors">
            Expositions
          </Link>
          <Link
            href="/espace-artiste"
            className="hover:text-patina transition-colors border border-ink px-3 py-1.5 rounded-sm hover:border-patina"
          >
            Espace artiste
          </Link>
        </nav>
      </div>
    </header>
  );
}
