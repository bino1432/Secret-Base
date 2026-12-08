"use client";

import Link from "next/link";
import { useT } from "@/lib/store";
import { btnPrimary } from "@/components/ui/styles";

const previewCard = "rounded-lg border border-line bg-surface p-2.5 text-[13px] font-medium";

export default function Hero() {
  const t = useT();

  return (
    <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-14 px-6 pt-20 pb-[72px]">
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[22px]">
        <span className="self-start rounded-full bg-soft px-3 py-1.5 text-[13px] font-semibold text-accent">
          {t.heroEyebrow}
        </span>
        <h1 className="m-0 font-display text-[clamp(38px,5vw,58px)] leading-[1.05] font-bold tracking-[-0.03em]">
          {t.heroTitle}
        </h1>
        <p className="m-0 max-w-[520px] text-lg text-muted">{t.heroSub}</p>
        <div className="flex flex-wrap gap-3 pt-1.5">
          <Link href="/projetos" className={`${btnPrimary} h-[52px] rounded-xl px-6 text-base no-underline`}>
            {t.heroCta}
          </Link>
          <a
            href="#como"
            className="inline-flex h-[52px] items-center rounded-xl border border-line px-[22px] font-semibold text-fg no-underline transition-colors hover:bg-surface"
          >
            {t.heroCta2}
          </a>
        </div>
      </div>

      {/* Prévia ilustrativa de um quadro */}
      <div
        aria-hidden="true"
        className="min-w-0 flex-[1_1_440px] rounded-[20px] border border-line bg-surface p-[18px] shadow-[0_24px_60px_-30px_rgba(48,29,158,0.45)]"
      >
        <div className="flex items-center gap-2 px-1 pt-0.5 pb-3.5">
          <div className="size-2.5 rounded-[3px] bg-primary" />
          <span className="text-sm font-semibold">{t.pvProject}</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="flex flex-col gap-2 rounded-xl bg-col p-2.5">
            <span className="text-xs font-semibold text-muted">{t.colTodo}</span>
            <div className={previewCard}>{t.pv1}</div>
            <div className={previewCard}>{t.pv2}</div>
          </div>
          <div className="flex flex-col gap-2 rounded-xl bg-col p-2.5">
            <span className="text-xs font-semibold text-muted">{t.colDoing}</span>
            <div
              className={`${previewCard} -rotate-2 border-2 border-primary shadow-[0_10px_24px_-12px_rgba(48,29,158,0.6)]`}
            >
              {t.pv3}
            </div>
            <div className="h-[38px] rounded-lg border-2 border-dashed border-line" />
          </div>
          <div className="flex flex-col gap-2 rounded-xl bg-col p-2.5">
            <span className="text-xs font-semibold text-muted">{t.colDone}</span>
            <div className={previewCard}>{t.pv4}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
