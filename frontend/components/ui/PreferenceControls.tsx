"use client";

import { LANGUAGES, type Lang } from "@/lib/i18n";
import { setLang, toggleTheme, useAppState, useT } from "@/lib/store";
import { GlobeIcon, MoonIcon, SunIcon } from "./Icons";

export function LanguageSelect({ className = "" }: { className?: string }) {
  const { lang } = useAppState();
  const t = useT();

  return (
    <label
      className={`flex h-11 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-2.5 text-muted ${className}`}
    >
      <GlobeIcon />
      <select
        aria-label={t.language}
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="min-w-0 flex-1 cursor-pointer border-0 bg-surface text-sm text-fg outline-none"
      >
        {LANGUAGES.map((l) => (
          <option key={l.value} value={l.value}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ThemeToggle() {
  const { theme } = useAppState();
  const t = useT();

  return (
    <button
      type="button"
      aria-label={t.toggleTheme}
      onClick={toggleTheme}
      className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-surface text-fg transition-colors hover:bg-col"
    >
      {theme === "light" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
