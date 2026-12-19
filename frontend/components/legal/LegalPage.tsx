"use client";

import Link from "next/link";
import { LEGAL_DOCS, LEGAL_UPDATED } from "@/lib/legal";
import { HTML_LANG } from "@/lib/i18n";
import { useAppState, useT } from "@/lib/store";
import { Brand } from "@/components/ui/Brand";
import { ChevronLeftIcon } from "@/components/ui/Icons";
import { LanguageSelect, ThemeToggle } from "@/components/ui/PreferenceControls";
import { btnGhost } from "@/components/ui/styles";

/** Página de Termos de uso ou Política de privacidade, no idioma escolhido. */
export default function LegalPage({ doc }: { doc: keyof typeof LEGAL_DOCS }) {
  const t = useT();
  const { lang } = useAppState();
  const content = LEGAL_DOCS[doc][lang];
  const updated = new Date(`${LEGAL_UPDATED}T12:00:00`).toLocaleDateString(HTML_LANG[lang]);

  return (
    <div className="mx-auto box-border flex max-w-[760px] flex-col gap-6 p-6">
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

      <main className="flex flex-col gap-5 rounded-[20px] border border-line bg-surface p-[clamp(20px,4vw,36px)]">
        <Brand size={32} textClass="text-[19px]" />
        <div>
          <h1 className="m-0 font-display text-[30px] font-bold tracking-[-0.02em]">{content.title}</h1>
          <p className="m-0 mt-1 text-sm text-muted">
            {t.legalUpdated}: {updated}
          </p>
        </div>
        <p className="m-0 leading-relaxed">{content.intro}</p>
        {content.sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-2">
            <h2 className="m-0 text-lg font-bold">{section.heading}</h2>
            {section.paragraphs.map((p) => (
              <p key={p} className="m-0 leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </section>
        ))}
        <nav className="flex gap-4 border-t border-line pt-4 text-sm">
          <Link href="/termos" className="font-semibold text-accent">
            {t.legalTerms}
          </Link>
          <Link href="/privacidade" className="font-semibold text-accent">
            {t.legalPrivacy}
          </Link>
        </nav>
      </main>
    </div>
  );
}
