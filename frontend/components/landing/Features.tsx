"use client";

import { useT } from "@/lib/store";

export default function Features() {
  const t = useT();
  const features = [
    { title: t.f1t, desc: t.f1d },
    { title: t.f2t, desc: t.f2d },
    { title: t.f3t, desc: t.f3d },
    { title: t.f4t, desc: t.f4d },
  ];

  return (
    <section id="recursos" className="scroll-mt-4 border-y border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-6 py-20">
        <h2 className="m-0 max-w-[640px] font-display text-[clamp(28px,3.4vw,38px)] leading-[1.15] font-bold tracking-[-0.02em]">
          {t.featTitle}
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
          {features.map((f, i) => (
            <div key={i} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-bg p-6">
              <div className="flex size-10 items-center justify-center rounded-[10px] bg-soft font-display font-bold text-accent">
                {i + 1}
              </div>
              <h3 className="m-0 text-lg font-bold">{f.title}</h3>
              <p className="m-0 text-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
