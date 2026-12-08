"use client";

import Link from "next/link";
import { useT } from "@/lib/store";
import { Brand } from "@/components/ui/Brand";
import { LanguageSelect, ThemeToggle } from "@/components/ui/PreferenceControls";
import { btnOutline, btnPrimary } from "@/components/ui/styles";

export default function LandingHeader() {
  const t = useT();

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-6 py-3">
        <Link href="/" className="flex-auto text-fg no-underline">
          <Brand />
        </Link>
        <nav aria-label="Principal" className="flex flex-wrap items-center gap-1.5">
          <a href="#recursos" className="px-3 py-2.5 font-medium text-muted no-underline hover:text-fg">
            {t.navFeatures}
          </a>
          <a href="#como" className="px-3 py-2.5 font-medium text-muted no-underline hover:text-fg">
            {t.navHow}
          </a>
          <LanguageSelect />
          <ThemeToggle />
          <Link href="/entrar" className={`${btnOutline} h-11 no-underline`}>
            {t.login}
          </Link>
          <Link href="/criar-conta" className={`${btnPrimary} h-11 no-underline`}>
            {t.signup}
          </Link>
        </nav>
      </div>
    </header>
  );
}
