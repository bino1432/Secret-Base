import type { ReactNode } from "react";
import AuthGate from "@/components/app/AuthGate";
import Sidebar from "@/components/app/Sidebar";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      {/* Abaixo de ~780px a sidebar vai para cima do conteúdo; `content-start` evita que ela estique. */}
      <div className="flex min-h-screen flex-wrap max-[780px]:content-start">
        <Sidebar />
        <main className="box-border min-w-0 flex-[999_1_560px] px-[clamp(16px,3.5vw,40px)] py-8">{children}</main>
      </div>
    </AuthGate>
  );
}
