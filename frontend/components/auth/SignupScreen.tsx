"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorKey, isStatus, type ErrorKey } from "@/lib/api";
import type { Dictionary } from "@/lib/i18n";
import { LIMITS, passwordTooLong } from "@/lib/limits";
import { setSession, useT } from "@/lib/store";
import { TextField } from "@/components/ui/Field";
import { btnPrimary } from "@/components/ui/styles";
import { SlowHint } from "@/components/ui/Status";
import { AuthHeading, AuthLayout, authCard, authInput } from "./AuthLayout";

type SignupForm = { name: string; email: string; password: string; confirm: string; terms: boolean };
type SignupError = "errName" | "errEmail" | "errPw" | "errPwLong" | "errPw2" | "errTerms" | ErrorKey;

const EMPTY: SignupForm = { name: "", email: "", password: "", confirm: "", terms: false };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Retorna a chave da primeira mensagem de erro, na ordem dos campos, ou null se estiver tudo certo. */
function validate(form: SignupForm): SignupError | null {
  if (!form.name.trim()) return "errName";
  if (!EMAIL_RE.test(form.email.trim())) return "errEmail";
  if (form.password.length < LIMITS.passwordMin) return "errPw";
  if (passwordTooLong(form.password)) return "errPwLong";
  if (form.password !== form.confirm) return "errPw2";
  if (!form.terms) return "errTerms";
  return null;
}

export default function SignupScreen() {
  const t: Dictionary = useT();
  const router = useRouter();
  const [form, setForm] = useState<SignupForm>(EMPTY);
  const [error, setError] = useState<SignupError | null>(null);
  const [sending, setSending] = useState(false);

  const set = <K extends keyof SignupForm>(key: K, value: SignupForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError(null);
  };

  return (
    <AuthLayout>
      <form
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          const err = validate(form);
          if (err) {
            setError(err);
            return;
          }
          setSending(true);
          try {
            const session = await api.register(form.name.trim(), form.email.trim(), form.password);
            setSession(session.token, session.profile);
            router.push("/projetos");
          } catch (apiError) {
            setError(isStatus(apiError, 409) ? "errEmailTaken" : errorKey(apiError));
            setSending(false);
          }
        }}
        className={`${authCard} max-w-[460px] gap-4`}
      >
        <AuthHeading title={t.signupTitle} subtitle={t.signupSub} />

        <TextField
          label={t.fullName}
          autoComplete="name"
          maxLength={LIMITS.userName}
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          inputClassName={authInput}
        />
        <TextField
          label={t.email}
          type="email"
          autoComplete="email"
          maxLength={LIMITS.email}
          placeholder="voce@email.com"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          inputClassName={authInput}
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
          <TextField
            label={t.password}
            type="password"
            autoComplete="new-password"
            maxLength={LIMITS.passwordMax}
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
            inputClassName={authInput}
          />
          <TextField
            label={t.confirmPassword}
            type="password"
            autoComplete="new-password"
            maxLength={LIMITS.passwordMax}
            value={form.confirm}
            onChange={(e) => set("confirm", e.target.value)}
            inputClassName={authInput}
          />
        </div>
        <p className="m-0 -mt-1.5 text-[13px] text-muted">{t.pwHint}</p>

        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted">
          <input
            type="checkbox"
            checked={form.terms}
            onChange={(e) => set("terms", e.target.checked)}
            className="mt-px size-[18px] flex-none accent-primary"
          />
          <span>
            {t.termsPre}
            {/* Abre em outra aba para não perder o que já foi preenchido. */}
            <Link href="/termos" target="_blank" className="font-semibold text-accent">
              {t.termsLink}
            </Link>
            {t.termsAnd}
            <Link href="/privacidade" target="_blank" className="font-semibold text-accent">
              {t.privacyLink}
            </Link>
            {t.termsPost}
          </span>
        </label>

        {error && (
          <p role="alert" className="m-0 rounded-[10px] bg-soft px-3 py-2.5 text-sm font-semibold text-danger">
            {t[error]}
          </p>
        )}

        <button type="submit" disabled={sending} className={`${btnPrimary} h-12 disabled:cursor-wait disabled:opacity-70`}>
          {t.signupBtn}
        </button>
        <SlowHint active={sending} />
        <p className="m-0 text-center text-sm text-muted">
          {t.haveAccount}{" "}
          <Link href="/entrar" className="font-semibold text-accent">
            {t.login}
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
