"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/* -------------------------------------------------------------------------- */
/*                              PORTE DE LA CONSOLE                           */
/* -------------------------------------------------------------------------- */
/*
 * Il n'y avait pas d'écran de connexion : le back-office s'ouvrait à n'importe
 * qui. Cette page est la seule chose qu'un visiteur sans cookie de session
 * obtient de `/admin`. Elle appelle `/api/auth/admin/login` — qui limite déjà
 * à dix tentatives par quart d'heure et gèle le compte quinze minutes après
 * cinq mots de passe erronés — et laisse le layout relire le cookie posé par
 * la réponse.
 *
 * Loi du 2026-10-19 : la porte prend la langue de la console, pas celle du
 * lieu. Une carte blanche sur fond gris, un bleu, des saisies à filet.
 * Les `id` des deux champs restent les mêmes : ils sont la cible des
 * vérifications automatisées du parcours d'entrée.
 */

export default function ConnexionAdmin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setPending(true);
    setMessage(null);

    try {
      const response = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const body = await response.json().catch(() => null);

      if (response.ok && body?.success) {
        setPassword("");
        router.replace("/admin");
        router.refresh();
        return;
      }

      setMessage(
        typeof body?.message === "string"
          ? body.message
          : "Connexion impossible pour le moment."
      );
    } catch {
      setMessage("Connexion impossible pour le moment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="font-console flex min-h-screen items-center justify-center bg-console-nuage px-6 py-16 text-console-encre">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-console-encre text-[14px] font-semibold text-console-fond">
            N
          </span>

          <span className="text-[15px] font-semibold">NUBI</span>

          <span className="text-[12px] text-console-note-claire">Console</span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-console-line bg-console-fond p-6 shadow-[0_1px_2px_rgba(60,64,67,0.08)]"
        >
          <h1 className="text-[18px] font-semibold leading-6 tracking-[-0.01em]">
            Se connecter
          </h1>

          <p className="mt-1 text-[13px] leading-5 text-console-note">
            Réservé à l&apos;équipe du lieu.
          </p>

          <div className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-[12px] font-medium text-console-note"
              >
                Adresse e-mail
              </label>

              <input
                id="admin-email"
                type="email"
                name="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-10 w-full rounded-md border border-console-line bg-console-fond px-3 text-[14px] outline-none transition-colors focus:border-console-accent focus:ring-2 focus:ring-console-accent/15"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[12px] font-medium text-console-note"
              >
                Mot de passe
              </label>

              <input
                id="admin-password"
                type="password"
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-10 w-full rounded-md border border-console-line bg-console-fond px-3 text-[14px] outline-none transition-colors focus:border-console-accent focus:ring-2 focus:ring-console-accent/15"
              />
            </div>
          </div>

          {message ? (
            <p
              role="alert"
              className="mt-4 rounded-md border border-console-rouge/25 bg-console-rouge-pale px-3 py-2 text-[12px] leading-5 text-console-rouge"
            >
              {message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="mt-6 flex h-10 w-full items-center justify-center rounded-md bg-console-accent text-[14px] font-medium text-console-fond transition-colors hover:bg-console-accent-fonce disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <p className="mt-4 text-center text-[12px] text-console-note-claire">
          Cinq mots de passe erronés gèlent le compte quinze minutes.
        </p>
      </div>
    </main>
  );
}
