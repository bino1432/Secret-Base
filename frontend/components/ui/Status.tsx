"use client";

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
