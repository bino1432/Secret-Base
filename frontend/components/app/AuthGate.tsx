"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { api, isStatus } from "@/lib/api";
import { setProfile, useAppState, useHydrated, useT } from "@/lib/store";
import { ErrorBanner, Loading, SlowHint } from "@/components/ui/Status";

/**
 * Protege a área logada: sem token manda para /entrar; com token carrega o usuário
 * (GET /User/me) antes de mostrar a página.
 */
export default function AuthGate({ children }: { children: ReactNode }) {
  const t = useT();
  const router = useRouter();
  const hydrated = useHydrated();
  const { token, profile } = useAppState();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      router.replace("/entrar");
      return;
    }
    if (profile) return;
    let cancelled = false;
    api
      .me()
      .then((me) => {
        if (!cancelled) setProfile(me);
      })
      .catch((error) => {
        // 401 já desloga sozinho (ver lib/api.ts) e cai no redirecionamento acima.
        if (!cancelled && !isStatus(error, 401)) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, token, profile, router, attempt]);

  if (hydrated && token && profile) return children;

  return (
    <div className="mx-auto flex min-h-screen max-w-[480px] flex-col justify-center p-6">
      {failed ? (
        <ErrorBanner
          message={t.errNetwork}
          onRetry={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        />
      ) : (
        <>
          <Loading />
          <SlowHint active />
        </>
      )}
    </div>
  );
}
