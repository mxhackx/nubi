"use client";

import { FormEvent, ReactNode, useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { logInUser } from "@/lib/nubi/api";
import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { Display, Eyebrow, Plate } from "@/components/nubi-ui";

export default function LoginPage() {
  const { t, path } = useI18n();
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
      setError(t.auth.shared.missingFields);
      return;
    }

    try {
      setLoading(true);

      /* Session ouverte par /api/auth/user/login sous forme de cookie :
         la redirection vers /account la relit côté client. */
      await logInUser({
        email: form.email.trim(),
        password: form.password,
      });

      window.location.href = path("/account");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.auth.shared.genericError
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative bg-noir text-ivoire">
      <div className="grid min-h-[calc(100vh-88px)] lg:grid-cols-2">
        <section className="relative overflow-hidden bg-noir-profond px-6 pb-16 pt-12 md:px-10 lg:px-14 lg:pb-24 xl:px-20">
          <div className="mx-auto max-w-xl">
            {/* La photo ouvre la colonne ; le titre prend l'encre dessous. */}
            <Plate
              alt={t.auth.login.imageAlt}
              focus="centre"
              height="h-[220px] max-h-[300px] md:h-[300px]"
              src={NUBI_IMAGES.cocktailsEnMain}
              surface="profond"
            />

            <div className="mt-14">
            <Eyebrow tone="feu" rule className="mb-8">
              {t.auth.login.heroEyebrow}
            </Eyebrow>

            <Display className="text-[clamp(2.6rem,6.4vw,5rem)]">
              {t.auth.login.heroTitleOne}
              <br />
              {t.auth.login.heroTitleTwo}
              <br />
              <span className="text-mauve-clair/75">{t.auth.login.heroTitleAccent}</span>
            </Display>

            <p className="mt-8 max-w-md text-sm leading-7 text-mauve-clair/75">
              {t.auth.login.heroLead}
            </p>

            <div className="mt-10 flex items-center gap-4 text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75">
              <span className="h-px w-10 bg-feu" />
              <span>{t.auth.login.heroAddress}</span>
            </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-12 md:px-8 lg:py-20">
          <div className="w-full max-w-[520px] border border-mauve/25 bg-noir-profond p-6 sm:p-8">
            <Eyebrow tone="perle">{t.auth.login.eyebrow}</Eyebrow>

            <Display as="h1" className="mt-6 text-[clamp(2.2rem,5vw,3.2rem)]">
              {t.auth.login.title}
            </Display>

            <p className="mt-5 text-sm leading-7 text-mauve-clair/75">
              {t.auth.login.lead}
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              <Field label={t.auth.shared.labelEmail} icon={<Mail size={15} />}>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder={t.auth.shared.emailPlaceholder}
                  autoComplete="email"
                  className="w-full border border-mauve/35 bg-transparent px-4 py-3.5 text-ivoire placeholder:text-mauve-clair/75 outline-none transition-colors focus:border-feu"
                />
              </Field>

              <Field label={t.auth.shared.labelPassword} icon={<LockKeyhole size={15} />}>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(event) =>
                      updateField("password", event.target.value)
                    }
                    placeholder={t.auth.login.passwordPlaceholder}
                    autoComplete="current-password"
                    className="w-full border border-mauve/35 bg-transparent px-4 py-3.5 pr-12 text-ivoire placeholder:text-mauve-clair/75 outline-none transition-colors focus:border-feu"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-mauve-clair/75 transition-colors hover:text-feu"
                    aria-label={
                      showPassword
                        ? t.auth.shared.hidePasswordAria
                        : t.auth.shared.showPasswordAria
                    }
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Field>

              <div className="flex justify-end">
                <Link
                  href="/contact"
                  className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75 transition-colors hover:text-feu"
                >
                  {t.auth.login.forgotPassword}
                </Link>
              </div>

              {error && (
                <div className="border border-perle/40 bg-perle/[0.06] px-4 py-3 text-sm leading-6 text-perle">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex h-14 w-full items-center justify-between bg-feu px-5 text-[10px] font-medium uppercase tracking-[0.25em] text-noir transition-colors hover:bg-perle disabled:cursor-not-allowed disabled:bg-ivoire/15 disabled:text-mauve-clair/75"
              >
                <span>{loading ? t.auth.login.submitting : t.auth.login.submit}</span>

                {!loading && (
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="mt-8 border-t border-mauve/25 pt-6">
              <p className="text-sm leading-7 text-mauve-clair/75">
                {t.auth.login.noAccount}{" "}
                <Link
                  href="/register"
                  className="text-[10px] uppercase tracking-[0.25em] text-feu transition-colors hover:text-perle"
                >
                  {t.auth.shared.registerLink}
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
      <label className="mb-2.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75">
        {icon && <span className="text-mauve-clair/75">{icon}</span>}

        {label}
      </label>

      {children}
    </div>
  );
}
