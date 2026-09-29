"use client";

import { FormEvent, ReactNode, useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, User } from "lucide-react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { registerUser } from "@/lib/nubi/api";
import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { Display, Eyebrow, Glow } from "@/components/nubi-ui";

export default function RegisterPage() {
  const { t, path } = useI18n();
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

  function updateField(field: keyof typeof form, value: string) {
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
      setError(t.auth.shared.missingFields);
      return;
    }

    if (form.password.length < 8) {
      setError(t.auth.register.passwordTooShort);
      return;
    }

    if (form.password !== form.passwordConfirmation) {
      setError(t.auth.register.passwordMismatch);
      return;
    }

    try {
      setLoading(true);

      /* /api/auth/user/register crée le compte ET ouvre la session :
         le visiteur arrive directement dans son espace. */
      await registerUser({
        name: `${form.firstName} ${form.lastName}`.trim(),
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
        <section className="relative overflow-hidden bg-noir-profond">
          <img
            src={NUBI_IMAGES.terrasseLounge}
            alt={t.auth.register.imageAlt}
            className="absolute inset-0 h-full w-full object-cover saturate-[0.8] brightness-[0.72]"
          />

          <div className="absolute inset-0 bg-noir/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/45 to-noir/10 lg:bg-gradient-to-r lg:from-noir lg:via-noir/40 lg:to-noir/15" />

          <Glow color="#18382D" opacity="34" className="-right-24 top-8" size={520} />

          <div className="relative z-10 flex min-h-[46vh] flex-col justify-end px-6 pb-12 md:px-10 lg:min-h-full lg:justify-center lg:px-14 lg:pb-0 xl:px-20">
            <div className="max-w-xl">
              <Eyebrow tone="or" rule className="mb-8">
                {t.auth.register.heroEyebrow}
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.4vw,5rem)]">
                {t.auth.register.heroTitleOne}
                <br />
                {t.auth.register.heroTitleTwo}
                <br />
                <span className="text-ivoire/25">{t.auth.register.heroTitleAccent}</span>
              </Display>

              <p className="mt-8 max-w-md text-sm leading-7 text-ivoire/50">
                {t.auth.register.heroLead}
              </p>

              <div className="mt-10 flex items-center gap-4 text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
                <span className="h-px w-10 bg-or" />
                <span>{t.auth.register.heroTags}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-12 md:px-8 lg:py-20">
          <div className="w-full max-w-[560px] border border-ivoire/10 bg-noir-profond p-6 sm:p-8">
            <Eyebrow tone="lumiere">{t.auth.register.eyebrow}</Eyebrow>

            <Display as="h1" className="mt-6 text-[clamp(2.2rem,5vw,3.2rem)]">
              {t.auth.register.title}
            </Display>

            <p className="mt-5 text-sm leading-7 text-ivoire/50">
              {t.auth.register.lead}
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t.auth.register.labelFirstName} icon={<User size={15} />}>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(event) =>
                      updateField("firstName", event.target.value)
                    }
                    placeholder={t.auth.register.firstNamePlaceholder}
                    autoComplete="given-name"
                    className="w-full rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 text-ivoire placeholder:text-ivoire/30 outline-none transition-colors focus:border-or"
                  />
                </Field>

                <Field label={t.auth.register.labelLastName}>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(event) =>
                      updateField("lastName", event.target.value)
                    }
                    placeholder={t.auth.register.lastNamePlaceholder}
                    autoComplete="family-name"
                    className="w-full rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 text-ivoire placeholder:text-ivoire/30 outline-none transition-colors focus:border-or"
                  />
                </Field>
              </div>

              <Field label={t.auth.shared.labelEmail} icon={<Mail size={15} />}>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder={t.auth.shared.emailPlaceholder}
                  autoComplete="email"
                  className="w-full rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 text-ivoire placeholder:text-ivoire/30 outline-none transition-colors focus:border-or"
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
                    placeholder={t.auth.register.passwordPlaceholder}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 pr-12 text-ivoire placeholder:text-ivoire/30 outline-none transition-colors focus:border-or"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-ivoire/35 transition-colors hover:text-or"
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

              <Field label={t.auth.register.labelConfirm}>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={form.passwordConfirmation}
                    onChange={(event) =>
                      updateField("passwordConfirmation", event.target.value)
                    }
                    placeholder={t.auth.register.confirmPlaceholder}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-ivoire/15 bg-transparent px-4 py-3.5 pr-12 text-ivoire placeholder:text-ivoire/30 outline-none transition-colors focus:border-or"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-ivoire/35 transition-colors hover:text-or"
                    aria-label={
                      showConfirmPassword
                        ? t.auth.shared.hidePasswordAria
                        : t.auth.shared.showPasswordAria
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </Field>

              {error && (
                <div className="border border-lumiere/40 bg-lumiere/[0.06] px-4 py-3 text-sm leading-6 text-lumiere">
                  {error}
                </div>
              )}

              <label className="flex cursor-pointer items-start gap-3 pt-1">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 accent-or"
                />

                <span className="text-xs leading-5 text-ivoire/50">
                  {t.auth.register.terms}
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="group flex h-14 w-full items-center justify-between bg-or px-5 text-[10px] font-medium uppercase tracking-[0.25em] text-noir transition-colors hover:bg-lumiere disabled:cursor-not-allowed disabled:bg-ivoire/15 disabled:text-ivoire/40"
              >
                <span>
                  {loading ? t.auth.register.submitting : t.auth.register.submit}
                </span>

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
                {t.auth.register.hasAccount}{" "}
                <Link
                  href="/login"
                  className="text-[10px] uppercase tracking-[0.25em] text-or transition-colors hover:text-lumiere"
                >
                  {t.auth.shared.loginLink}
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
