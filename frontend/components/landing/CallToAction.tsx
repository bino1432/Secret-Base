"use client";

import Link from "next/link";
import { useT } from "@/lib/store";

export default function CallToAction() {
  const t = useT();

  return (
    <>
      <section className="mx-auto max-w-[1200px] px-6 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-brand px-10 py-14 text-white">
          <h2 className="m-0 max-w-[560px] font-display text-[clamp(26px,3vw,34px)] leading-[1.15] font-bold tracking-[-0.02em]">
            {t.ctaTitle}
          </h2>
          <Link
            href="/projetos"
            className="inline-flex h-[52px] items-center rounded-xl bg-white px-6 text-base font-bold text-brand no-underline transition-opacity hover:opacity-90"
          >
            {t.ctaBtn}
          </Link>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 p-6 text-sm text-muted">
          <span>{t.footer}</span>
          <nav className="flex gap-4">
            <Link href="/termos" className="text-muted hover:text-fg">
              {t.legalTerms}
            </Link>
            <Link href="/privacidade" className="text-muted hover:text-fg">
              {t.legalPrivacy}
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
