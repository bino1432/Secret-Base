"use client";

import { useT } from "@/lib/store";

export default function HowItWorks() {
  const t = useT();
  const steps = [
    { title: t.s1t, desc: t.s1d },
    { title: t.s2t, desc: t.s2d },
    { title: t.s3t, desc: t.s3d },
  ];

  return (
    <section id="como" className="mx-auto flex max-w-[1200px] scroll-mt-4 flex-col gap-10 px-6 py-20">
      <h2 className="m-0 font-display text-[clamp(28px,3.4vw,38px)] font-bold tracking-[-0.02em]">{t.howTitle}</h2>
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-7 p-0">
        {steps.map((step, i) => (
          <li key={i} className="flex flex-col gap-2.5 border-t-2 border-primary pt-[18px]">
            <span className="font-display text-sm font-bold text-accent">0{i + 1}</span>
            <h3 className="m-0 text-xl font-bold">{step.title}</h3>
            <p className="m-0 text-muted">{step.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
