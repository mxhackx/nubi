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
    <div className="w-full max-w-[420px] rounded-[20px] border border-white/[0.08] bg-white/[0.03] p-8">
      <p className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#D4A44B]">
        Accès réservé
      </p>

      <h1 className="mt-4 font-revolve text-[34px] leading-none tracking-[-0.01em] text-white">
        Tableau de bord
      </h1>

      <p className="mt-4 text-[13px] leading-6 text-white/45">
        Gestion de la carte, des réservations, des galeries et des
        publications du NUBI.
      </p>

      <form onSubmit={handleSubmit} className="mt-9 space-y-4">
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.22em] text-white/40">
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
            className="w-full rounded-[12px] border border-white/[0.1] bg-noir/40 px-4 py-3 text-[14px] text-white outline-none transition-colors duration-300 placeholder:text-white/25 focus:border-[#D4A44B]"
            placeholder="vous@nubi.bj"
          />
        </label>

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.22em] text-white/40">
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
            className="w-full rounded-[12px] border border-white/[0.1] bg-noir/40 px-4 py-3 text-[14px] text-white outline-none transition-colors duration-300 placeholder:text-white/25 focus:border-[#D4A44B]"
            placeholder="••••••••"
          />
        </label>

        {error && (
          <p className="flex items-start gap-3 rounded-[12px] border border-[#A9444E]/40 bg-[#A9444E]/10 px-4 py-3 text-[12px] leading-5 text-[#F5F3EE]/80">
            <AlertCircle size={14} className="mt-0.5 shrink-0 text-[#D4A44B]" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-3 rounded-[12px] bg-[#D4A44B] px-6 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-[#1C1B1A] transition-colors duration-500 hover:bg-[#F1C75B] disabled:cursor-not-allowed disabled:opacity-50"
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
    <main className="flex min-h-screen items-center justify-center bg-[#1C1B1A] px-6 py-16">
      <div className="w-full max-w-[420px]">
        <p className="mb-10 text-center font-revolve text-[42px] leading-none tracking-[0.14em] text-white">
          NUBI
        </p>

        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>

        <p className="mt-8 text-center text-[11px] leading-5 text-white/30">
          Oubli de mot de passe ? Demandez un code temporaire à
          l&apos;administrateur de l&apos;établissement.
        </p>
      </div>
    </main>
  );
}
