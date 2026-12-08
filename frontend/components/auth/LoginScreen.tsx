"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/store";
import { TextField } from "@/components/ui/Field";
import { btnPrimary } from "@/components/ui/styles";
import { AuthHeading, AuthLayout, authCard, authInput } from "./AuthLayout";

export default function LoginScreen() {
  const t = useT();
  const router = useRouter();

  return (
    <AuthLayout>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          // Ainda sem autenticação real: entrar leva direto aos projetos, como no protótipo.
          router.push("/projetos");
        }}
        className={`${authCard} max-w-[420px] gap-[18px]`}
      >
        <AuthHeading title={t.loginTitle} subtitle={t.loginSub} />
        <TextField label={t.email} type="email" name="email" autoComplete="email" placeholder="voce@email.com" inputClassName={authInput} />
        <TextField label={t.password} type="password" name="password" autoComplete="current-password" inputClassName={authInput} />
        <button type="submit" className={`${btnPrimary} h-12`}>
          {t.loginBtn}
        </button>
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
