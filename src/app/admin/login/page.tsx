"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, KeyRound, LoaderCircle, LockKeyhole, Mail } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!form.email || !form.password) {
      setError("Renseignez votre email et votre mot de passe.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message || "Connexion impossible."
        );
      }

      router.replace(searchParams.get("next") || "/admin");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Connexion impossible."
      );
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[420px] border border-mauve/25 bg-blanc/[0.04] p-8">
      <p className="text-[9px] font-medium uppercase tracking-[0.28em] text-feu">
        Accès réservé
      </p>

      <h1 className="mt-4 font-revolve text-[34px] leading-none tracking-[-0.01em] text-blanc">
        Tableau de bord
      </h1>

      <p className="mt-4 text-[13px] leading-6 text-mauve-clair/75">
        Gestion de la carte, des réservations, des galeries et des
        publications du NUBI.
      </p>

      <form onSubmit={handleSubmit} className="mt-9 space-y-4">
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.22em] text-mauve-clair/75">
            <Mail size={12} />
            Email
          </span>

          <input
            type="email"
            autoComplete="username"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
            className="w-full border border-mauve/25 bg-panneau px-4 py-3 text-[14px] text-blanc outline-none transition-colors duration-300 placeholder:text-mauve-clair/75 focus:border-feu"
            placeholder="vous@nubi.bj"
          />
        </label>

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.22em] text-mauve-clair/75">
            <LockKeyhole size={12} />
            Mot de passe
          </span>

          <input
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                password: event.target.value,
              }))
            }
            className="w-full border border-mauve/25 bg-panneau px-4 py-3 text-[14px] text-blanc outline-none transition-colors duration-300 placeholder:text-mauve-clair/75 focus:border-feu"
            placeholder="••••••••"
          />
        </label>

        {error && (
          <p className="flex items-start gap-3 border border-rouge/40 bg-rouge/10 px-4 py-3 text-[12px] leading-5 text-blanc/80">
            <AlertCircle size={14} className="mt-0.5 shrink-0 text-feu" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-3 bg-feu px-6 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-encre transition-colors duration-500 hover:bg-feu disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : (
            <KeyRound size={14} />
          )}
          {loading ? "Connexion…" : "Se connecter"}

          {!loading && (
            <ArrowRight
              size={14}
              className="transition-transform duration-500 group-hover:translate-x-1"
            />
          )}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-encre px-6 py-16">
      <div className="w-full max-w-[420px]">
        <p className="mb-10 text-center font-revolve text-[42px] leading-none tracking-[0.14em] text-blanc">
          NUBI
        </p>

        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>

        <p className="mt-8 text-center text-[11px] leading-5 text-mauve-clair/75">
          Oubli de mot de passe ? Demandez un code temporaire à
          l&apos;administrateur de l&apos;établissement.
        </p>
      </div>
    </main>
  );
}
