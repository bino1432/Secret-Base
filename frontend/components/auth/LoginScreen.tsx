"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorKey, isStatus, type ErrorKey } from "@/lib/api";
import { LIMITS } from "@/lib/limits";
import { setSession, useT } from "@/lib/store";
import { TextField } from "@/components/ui/Field";
import { btnPrimary } from "@/components/ui/styles";
import { SlowHint } from "@/components/ui/Status";
import { AuthHeading, AuthLayout, authCard, authInput } from "./AuthLayout";

export default function LoginScreen() {
  const t = useT();
  const router = useRouter();
  const [error, setError] = useState<ErrorKey | null>(null);
  const [sending, setSending] = useState(false);

  return (
    <AuthLayout>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setSending(true);
          setError(null);
          try {
            const session = await api.login(String(data.get("email")).trim(), String(data.get("password")));
            setSession(session.token, session.profile);
            router.push("/projetos");
          } catch (err) {
            setError(isStatus(err, 401) || isStatus(err, 400) ? "errLogin" : errorKey(err));
            setSending(false);
          }
        }}
        onChange={() => setError(null)}
        className={`${authCard} max-w-[420px] gap-[18px]`}
      >
        <AuthHeading title={t.loginTitle} subtitle={t.loginSub} />
        <TextField label={t.email} type="email" name="email" required maxLength={LIMITS.email} autoComplete="email" placeholder="voce@email.com" inputClassName={authInput} />
        <TextField label={t.password} type="password" name="password" required maxLength={LIMITS.passwordMax} autoComplete="current-password" inputClassName={authInput} />
        {error && (
          <p role="alert" className="m-0 rounded-[10px] bg-soft px-3 py-2.5 text-sm font-semibold text-danger">
            {t[error]}
          </p>
        )}
        <button type="submit" disabled={sending} className={`${btnPrimary} h-12 disabled:cursor-wait disabled:opacity-70`}>
          {t.loginBtn}
        </button>
        <SlowHint active={sending} />
        <p className="m-0 text-center text-sm text-muted">
          {t.noAccount}{" "}
          <Link href="/criar-conta" className="font-semibold text-accent">
            {t.signup}
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
