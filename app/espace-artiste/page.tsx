"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setStatus(error ? "error" : "sent");
  }

  return (
    <div className="max-w-md mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <h1 className="font-display italic text-4xl mb-2">Espace artiste</h1>
      <p className="text-ink/60 mb-10">
        Connectez-vous avec votre email pour gérer votre fiche, vos photos et réserver une
        semaine d'exposition. Pas de mot de passe : vous recevrez un lien de connexion.
      </p>

      {status === "sent" ? (
        <p className="font-mono text-sm border border-line rounded-sm px-4 py-4 bg-patina/5">
          Un lien de connexion vient de vous être envoyé à <strong>{email}</strong>. Ouvrez-le
          depuis cet appareil pour accéder à votre espace.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            placeholder="votre@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-line rounded-sm px-4 py-3 bg-transparent focus:border-patina outline-none"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="font-mono text-xs uppercase tracking-label border border-ink px-5 py-3 rounded-sm hover:bg-ink hover:text-wall transition-colors disabled:opacity-40"
          >
            {status === "sending" ? "Envoi…" : "Recevoir le lien de connexion"}
          </button>
          {status === "error" && (
            <p className="text-label text-sm">Une erreur est survenue, réessayez.</p>
          )}
        </form>
      )}
    </div>
  );
}
