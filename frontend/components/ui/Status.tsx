"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/store";
import { btnOutline } from "./styles";

/** Faixa de erro com botão opcional de tentar de novo. */
export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useT();
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-soft px-4 py-3">
      <span className="text-sm font-semibold text-danger">{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${btnOutline} h-9 bg-surface text-sm`}>
          {t.retry}
        </button>
      )}
    </div>
  );
}

export function Loading() {
  const t = useT();
  return (
    <p role="status" className="m-0 p-10 text-center text-muted">
      {t.loading}
    </p>
  );
}

/**
 * Aviso que aparece quando uma requisição demora: no plano grátis do Render o back-end
 * dorme depois de 15 min sem uso e leva perto de 1 minuto para acordar.
 */
export function SlowHint({ active }: { active: boolean }) {
  const t = useT();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [active]);

  if (!active || !slow) return null;
  return (
    <p role="status" className="m-0 text-center text-sm text-muted">
      {t.waking}
    </p>
  );
}
