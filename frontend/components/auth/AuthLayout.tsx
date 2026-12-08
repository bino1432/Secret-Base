"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useT } from "@/lib/store";
import { LogoMark } from "@/components/ui/Brand";
import { ChevronLeftIcon } from "@/components/ui/Icons";
import { LanguageSelect, ThemeToggle } from "@/components/ui/PreferenceControls";
import { btnGhost } from "@/components/ui/styles";

/** Moldura das telas de login e cadastro: voltar, idioma/tema e o cartão centralizado. */
export function AuthLayout({ children }: { children: ReactNode }) {
  const t = useT();

  return (
    <div className="box-border flex min-h-screen flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className={`${btnGhost} h-11 px-3 no-underline`}>
          <ChevronLeftIcon />
          {t.backHome}
        </Link>
        <div className="flex gap-2">
          <LanguageSelect />
          <ThemeToggle />
        </div>
      </div>
      <main className="flex flex-1 items-center justify-center">{children}</main>
    </div>
  );
}

/** Logo + título + subtítulo no topo do cartão. */
export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <>
      <LogoMark size={40} />
      <div>
        <h1 className="m-0 mb-1 font-display text-[28px] font-bold tracking-[-0.02em]">{title}</h1>
        <p className="m-0 text-muted">{subtitle}</p>
      </div>
    </>
  );
}

export const authCard =
  "box-border flex w-full flex-col rounded-[20px] border border-line bg-surface p-9";

export const authInput = "h-[46px] px-3.5";
