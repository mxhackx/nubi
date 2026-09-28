"use client";

import { FormEvent, ReactNode, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { Display, Eyebrow, Glow } from "../components/nubi-ui";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!form.email || !form.password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    try {
      setLoading(true);

      /*
       * Connexion Laravel
       *
       * Remplace le bloc temporaire ci-dessous par :
       *
       * const response = await fetch(
       *   `${process.env.NEXT_PUBLIC_API_URL}/api/login`,
       *   {
       *     method: "POST",
       *     headers: {
       *       "Content-Type": "application/json",
       *     },
       *     credentials: "include",
       *     body: JSON.stringify({
       *       email: form.email,
       *       password: form.password,
       *     }),
       *   }
       * );
       *
       * const data = await response.json();
       *
       * if (!response.ok) {
       *   throw new Error(
       *     data.message || "Email ou mot de passe incorrect."
       *   );
       * }
       *
       * window.location.href = "/account";
       */

      await new Promise((resolve) => setTimeout(resolve, 900));

      window.location.href = "/account";
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative bg-noir text-ivoire">
      <div className="grid min-h-[calc(100vh-88px)] lg:grid-cols-2">
        <section className="relative overflow-hidden bg-noir-profond">
          <img
            src={NUBI_IMAGES.cocktailsEnMain}
            alt="Cocktails au comptoir NUBI"
            className="absolute inset-0 h-full w-full object-cover saturate-[0.8] brightness-[0.72]"
          />

          <div className="absolute inset-0 bg-noir/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/45 to-noir/10 lg:bg-gradient-to-r lg:from-noir lg:via-noir/40 lg:to-noir/15" />

          <Glow color="#D4A44B" opacity="18" className="-left-28 bottom-4" size={460} />

          <div className="relative z-10 flex min-h-[46vh] flex-col justify-end px-6 pb-12 md:px-10 lg:min-h-full lg:justify-center lg:px-14 lg:pb-0 xl:px-20">
            <div className="max-w-xl">
              <Eyebrow tone="or" rule className="mb-8">
                NUBI · Espace personnel
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.4vw,5rem)]">
                Retrouvez
                <br />
                votre table,
                <br />
                <span className="text-ivoire/25">votre nuit.</span>
              </Display>

              <p className="mt-8 max-w-md text-sm leading-7 text-ivoire/50">
                Connectez-vous pour retrouver vos réservations, suivre vos
                paiements et prolonger votre expérience chez NUBI, entre la
                table et la piste.
              </p>

              <div className="mt-10 flex items-center gap-4 text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
                <span className="h-px w-10 bg-or" />
                <span>Togbin · Route des Pêches · Cotonou</span>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-12 md:px-8 lg:py-20">
          <div className="w-full max-w-[520px] border border-ivoire/10 bg-noir-profond p-6 sm:p-8">
            <Eyebrow tone="lumiere">Bon retour</Eyebrow>

            <Display as="h1" className="mt-6 text-[clamp(2.2rem,5vw,3.2rem)]">
              Se connecter
            </Display>

            <p className="mt-5 text-sm leading-7 text-ivoire/50">
              Accédez à vos réservations et à votre espace personnel NUBI.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              <Field label="Adresse email" icon={<Mail size={15} />}>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="vous@exemple.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 text-ivoire placeholder:text-ivoire/30 outline-none transition-colors focus:border-or"
                />
              </Field>

              <Field label="Mot de passe" icon={<LockKeyhole size={15} />}>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(event) =>
                      updateField("password", event.target.value)
                    }
                    placeholder="Votre mot de passe"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 pr-12 text-ivoire placeholder:text-ivoire/30 outline-none transition-colors focus:border-or"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-ivoire/35 transition-colors hover:text-or"
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Field>

              <div className="flex justify-end">
                <Link
                  href="/contact"
                  className="text-[10px] uppercase tracking-[0.2em] text-ivoire/50 transition-colors hover:text-or"
                >
                  Mot de passe oublié ?
                </Link>
              </div>

              {error && (
                <div className="border border-lumiere/40 bg-lumiere/[0.06] px-4 py-3 text-sm leading-6 text-lumiere">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex h-14 w-full items-center justify-between bg-or px-5 text-[10px] font-medium uppercase tracking-[0.25em] text-noir transition-colors hover:bg-lumiere disabled:cursor-not-allowed disabled:bg-ivoire/15 disabled:text-ivoire/40"
              >
                <span>{loading ? "Connexion..." : "Se connecter"}</span>

                {!loading && (
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="mt-8 border-t border-ivoire/10 pt-6">
              <p className="text-sm leading-7 text-ivoire/50">
                Vous n&apos;avez pas encore de compte ?{" "}
                <Link
                  href="/register"
                  className="text-[10px] uppercase tracking-[0.25em] text-or transition-colors hover:text-lumiere"
                >
                  Créer un compte
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ivoire/50">
        {icon && <span className="text-ivoire/30">{icon}</span>}

        {label}
      </label>

      {children}
    </div>
  );
}
