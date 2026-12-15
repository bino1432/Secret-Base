"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { initials } from "@/lib/data";
import { logout, useAppState, useT } from "@/lib/store";
import { Brand } from "@/components/ui/Brand";
import { BoardIcon, LogoutIcon, UserIcon } from "@/components/ui/Icons";
import { LanguageSelect, ThemeToggle } from "@/components/ui/PreferenceControls";
import { btnIcon } from "@/components/ui/styles";

function NavItem({ href, active, icon, children }: { href: string; active: boolean; icon: ReactNode; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex h-11 items-center gap-2.5 rounded-[10px] px-3 font-semibold no-underline transition-colors ${
        active ? "bg-soft text-accent" : "text-muted hover:bg-col hover:text-fg"
      }`}
    >
      {icon}
      {children}
    </Link>
  );
}

function SidebarNav({ pathname }: { pathname: string | null }) {
  const t = useT();
  const onProfile = pathname === "/perfil";

  return (
    <nav aria-label="App" className="flex flex-col gap-1">
      <NavItem href="/projetos" active={pathname !== null && !onProfile} icon={<BoardIcon />}>
        {t.projects}
      </NavItem>
      <NavItem href="/perfil" active={onProfile} icon={<UserIcon />}>
        {t.profile}
      </NavItem>
    </nav>
  );
}

function ActiveSidebarNav() {
  return <SidebarNav pathname={usePathname()} />;
}

export default function Sidebar() {
  const t = useT();
  const { profile } = useAppState();

  return (
    <aside className="box-border flex flex-[1_1_220px] flex-col gap-5 border-r border-line bg-surface px-4 py-5">
      <Link href="/projetos" className="px-2 text-fg no-underline">
        <Brand size={32} textClass="text-[19px]" />
      </Link>

      {/* usePathname pode suspender em rotas dinâmicas com Cache Components. */}
      <Suspense fallback={<SidebarNav pathname={null} />}>
        <ActiveSidebarNav />
      </Suspense>

      <div className="flex-1" />

      <div className="flex flex-wrap gap-2">
        <LanguageSelect className="flex-auto" />
        <ThemeToggle />
      </div>

      <div className="flex items-center gap-2.5 border-t border-line px-2 pt-2.5">
        <div className="flex size-9 flex-none items-center justify-center rounded-full bg-soft text-[13px] font-bold text-accent">
          {initials(profile?.name ?? "")}
        </div>
        <div className="min-w-0 flex-1 text-[13px] leading-[1.3]">
          <div className="truncate font-semibold">{profile?.name}</div>
          <div className="truncate text-muted">{profile?.email}</div>
        </div>
        {/* Sem token, a área logada manda para /entrar. */}
        <button type="button" onClick={logout} aria-label={t.logout} title={t.logout} className={btnIcon}>
          <LogoutIcon />
        </button>
      </div>
    </aside>
  );
}
