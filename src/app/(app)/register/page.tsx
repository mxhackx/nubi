"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  User,
} from "lucide-react";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    passwordConfirmation: "",
  });

  const [error, setError] = useState("");

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (
      !form.firstName ||
      !form.lastName ||
      !form.email ||
      !form.password ||
      !form.passwordConfirmation
    ) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    if (form.password.length < 8) {
      setError(
        "Le mot de passe doit contenir au moins 8 caractères."
      );
      return;
    }

    if (form.password !== form.passwordConfirmation) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      setLoading(true);

      /*
       * Exemple de connexion avec ton Laravel backend.
       *
       * const response = await fetch(
       *   `${process.env.NEXT_PUBLIC_API_URL}/api/register`,
       *   {
       *     method: "POST",
       *     headers: {
       *       "Content-Type": "application/json",
       *     },
       *     credentials: "include",
       *     body: JSON.stringify({
       *       first_name: form.firstName,
       *       last_name: form.lastName,
       *       email: form.email,
       *       password: form.password,
       *       password_confirmation:
       *         form.passwordConfirmation,
       *     }),
       *   }
       * );
       *
       * const data = await response.json();
       *
       * if (!response.ok) {
       *   throw new Error(
       *     data.message || "Une erreur est survenue."
       *   );
       * }
       *
       * window.location.href = "/account";
       */

      await new Promise((resolve) =>
        setTimeout(resolve, 900)
      );

      window.location.href = "/account";
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-white text-black">
      {/* HEADER */}
      <header className="absolute left-0 right-0 top-0 z-30">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="text-2xl font-bold tracking-[-0.06em]"
          >
            NUBI
          </Link>

          <div className="text-sm text-neutral-500">
            Déjà membre ?
            <Link
              href="/login"
              className="ml-2 font-medium text-black underline underline-offset-4"
            >
              Se connecter
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* LEFT — VISUAL */}
        <section className="relative hidden min-h-screen overflow-hidden bg-[#f2f1ed] lg:block">
          <Image
            src="/images/nubi-register.jpg"
            alt="NUBI"
            fill
            priority
            className="object-cover"
          />

          <div className="absolute inset-0 bg-black/10" />

          <div className="absolute bottom-0 left-0 right-0 p-10 xl:p-14">
            <div className="max-w-xl border-l border-white/70 pl-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">
                NUBI
              </p>

              <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-0.04em] xl:text-5xl">
                Une table.
                <br />
                Un moment.
                <br />
                Une expérience.
              </h2>

              <p className="mt-5 max-w-md text-sm leading-6 text-white/80">
                Créez votre compte pour retrouver vos
                réservations et profiter pleinement de votre
                expérience chez NUBI.
              </p>
            </div>
          </div>
        </section>

        {/* RIGHT — FORM */}
        <section className="flex min-h-screen items-center justify-center px-5 pb-12 pt-28 sm:px-8 lg:px-12 lg:pt-20">
          <div className="w-full max-w-[500px]">
            {/* INTRO */}
            <div className="mb-9">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                Bienvenue chez NUBI
              </p>

              <h1 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                Créer un compte
              </h1>

              <p className="mt-4 max-w-md text-sm leading-6 text-neutral-500">
                Quelques informations suffisent pour créer
                votre espace personnel.
              </p>
            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              {/* NAME */}
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Prénom"
                  icon={<User size={17} />}
                >
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(event) =>
                      updateField(
                        "firstName",
                        event.target.value
                      )
                    }
                    placeholder="Votre prénom"
                    autoComplete="given-name"
                    className="input"
                  />
                </Field>

                <Field label="Nom">
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(event) =>
                      updateField(
                        "lastName",
                        event.target.value
                      )
                    }
                    placeholder="Votre nom"
                    autoComplete="family-name"
                    className="input"
                  />
                </Field>
              </div>

              {/* EMAIL */}
              <Field
                label="Adresse email"
                icon={<Mail size={17} />}
              >
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  placeholder="vous@exemple.com"
                  autoComplete="email"
                  className="input"
                />
              </Field>

              {/* PASSWORD */}
              <Field
                label="Mot de passe"
                icon={<LockKeyhole size={17} />}
              >
                <div className="relative">
                  <input
                    type={
                      showPassword ? "text" : "password"
                    }
                    value={form.password}
                    onChange={(event) =>
                      updateField(
                        "password",
                        event.target.value
                      )
                    }
                    placeholder="Minimum 8 caractères"
                    autoComplete="new-password"
                    className="input pr-12"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-neutral-400 transition-colors hover:text-black"
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </Field>

              {/* CONFIRM PASSWORD */}
              <Field label="Confirmer le mot de passe">
                <div className="relative">
                  <input
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    value={form.passwordConfirmation}
                    onChange={(event) =>
                      updateField(
                        "passwordConfirmation",
                        event.target.value
                      )
                    }
                    placeholder="Retapez votre mot de passe"
                    autoComplete="new-password"
                    className="input pr-12"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        (value) => !value
                      )
                    }
                    className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-neutral-400 transition-colors hover:text-black"
                    aria-label={
                      showConfirmPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </Field>

              {/* ERROR */}
              {error && (
                <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* TERMS */}
              <label className="flex cursor-pointer items-start gap-3 pt-1">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 accent-black"
                />

                <span className="text-xs leading-5 text-neutral-500">
                  J'accepte les conditions d'utilisation et
                  la politique de confidentialité de NUBI.
                </span>
              </label>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="group flex h-14 w-full items-center justify-between bg-black px-5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-400"
              >
                <span>
                  {loading
                    ? "Création du compte..."
                    : "Créer mon compte"}
                </span>

                {!loading && (
                  <ArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            {/* LOGIN */}
            <div className="mt-8 border-t border-neutral-200 pt-6 text-center">
              <p className="text-sm text-neutral-500">
                Vous avez déjà un compte ?
                <Link
                  href="/login"
                  className="ml-1 font-medium text-black underline underline-offset-4"
                >
                  Se connecter
                </Link>
              </p>
            </div>

            {/* FOOTER */}
            <div className="mt-12 flex items-center justify-between text-xs text-neutral-400">
              <span>© {new Date().getFullYear()} NUBI</span>

              <div className="flex gap-4">
                <Link
                  href="/about"
                  className="transition-colors hover:text-black"
                >
                  À propos
                </Link>

                <Link
                  href="/contact"
                  className="transition-colors hover:text-black"
                >
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* INPUT STYLES */}
      <style jsx global>{`
        .input {
          width: 100%;
          height: 52px;
          border: 1px solid #e5e5e5;
          background: #ffffff;
          padding: 0 14px;
          font-size: 14px;
          color: #000000;
          outline: none;
          transition:
            border-color 150ms ease,
            box-shadow 150ms ease;
        }

        .input::placeholder {
          color: #a3a3a3;
        }

        .input:hover {
          border-color: #cfcfcf;
        }

        .input:focus {
          border-color: #000000;
          box-shadow: 0 0 0 1px #000000;
        }

        @media (max-width: 640px) {
          .input {
            height: 50px;
          }
        }
      `}</style>
    </main>
  );
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-black">
        {icon && (
          <span className="text-neutral-400">{icon}</span>
        )}

        {label}
      </label>

      {children}
    </div>
  );
}
