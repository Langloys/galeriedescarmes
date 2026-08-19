export default function Footer() {
  return (
    <footer className="border-t border-line mt-24">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row justify-between gap-2 font-mono text-[0.7rem] uppercase tracking-label text-ink/60">
        <p>La Galerie — un artiste, une semaine</p>
        <p>© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
