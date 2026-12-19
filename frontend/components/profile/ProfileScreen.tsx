"use client";

import { useState } from "react";
import { api, errorKey, isStatus, type ErrorKey } from "@/lib/api";
import { initials, type Profile } from "@/lib/data";
import { LANGUAGES, type Lang } from "@/lib/i18n";
import { LIMITS } from "@/lib/limits";
import { setLang, setProfile, setTheme, useAppState, useT, type Theme } from "@/lib/store";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { CheckIcon } from "@/components/ui/Icons";
import { ErrorBanner } from "@/components/ui/Status";
import { btnPrimary, inputBase } from "@/components/ui/styles";
import DeleteAccountSection from "./DeleteAccountSection";
import PasswordSection from "./PasswordSection";

type ProfileForm = Omit<Profile, "id">;

const EMPTY_FORM: ProfileForm = { name: "", email: "", role: "", bio: "" };
const card = "flex flex-col rounded-2xl border border-line bg-surface p-6";

export default function ProfileScreen() {
  const t = useT();
  const { profile, theme, lang } = useAppState();
  // Rascunho local: só é enviado ao back-end ao clicar em "Salvar alterações".
  const [draft, setDraft] = useState<ProfileForm | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  // 400 aqui quase sempre é e-mail inválido (os outros campos têm limite no próprio input).
  const [error, setError] = useState<ErrorKey | "errEmail" | null>(null);
  const form: ProfileForm = draft ?? profile ?? EMPTY_FORM;

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      setProfile(await api.updateMe({ ...form, name: form.name.trim(), email: form.email.trim() }));
      setDraft(null);
      setSaved(true);
    } catch (err) {
      setError(isStatus(err, 409) ? "errEmailTaken" : isStatus(err, 400) ? "errEmail" : errorKey(err));
    }
    setSaving(false);
  };

  const change = (key: keyof ProfileForm) => (e: { target: { value: string } }) => {
    setDraft({ ...form, [key]: e.target.value });
    setSaved(false);
    setError(null);
  };

  return (
    <div className="flex max-w-[760px] flex-col gap-6">
      <div>
        <h1 className="m-0 font-display text-[32px] font-bold tracking-[-0.02em]">{t.profileTitle}</h1>
        <p className="m-0 mt-1 text-muted">{t.profileSub}</p>
      </div>

      <section className={`${card} gap-5`}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex size-[72px] items-center justify-center rounded-full bg-primary font-display text-[26px] font-bold text-white">
            {initials(form.name)}
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-lg font-bold">{form.name}</span>
            {/* Upload de foto ainda não implementado (não há back-end para isso). */}
            <button
              type="button"
              disabled
              title="Em breve"
              className="h-9 cursor-not-allowed self-start rounded-lg border border-line bg-transparent px-3 text-sm font-semibold text-fg opacity-70"
            >
              {t.changePhoto}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
          <TextField label={t.fullName} autoComplete="name" maxLength={LIMITS.userName} value={form.name} onChange={change("name")} />
          <TextField label={t.email} type="email" autoComplete="email" maxLength={LIMITS.email} value={form.email} onChange={change("email")} />
          <TextField label={t.role} maxLength={LIMITS.role} value={form.role} onChange={change("role")} />
        </div>
        <TextAreaField label={t.bio} maxLength={LIMITS.bio} value={form.bio} onChange={change("bio")} />
      </section>

      <section className={`${card} gap-[18px]`}>
        <h2 className="m-0 text-lg font-bold">{t.prefs}</h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-medium">{t.theme}</span>
          <div role="group" aria-label={t.theme} className="flex gap-1 rounded-xl border border-line bg-bg p-1">
            {(["light", "dark"] as Theme[]).map((value) => {
              const on = theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTheme(value)}
                  className={`h-10 cursor-pointer rounded-[9px] border-0 px-4 font-semibold transition-colors ${
                    on ? "bg-primary text-white" : "bg-transparent text-muted hover:text-fg"
                  }`}
                >
                  {value === "light" ? t.light : t.dark}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-[18px]">
          <span className="font-medium">{t.language}</span>
          <select
            aria-label={t.language}
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            className={`${inputBase} h-11 cursor-pointer`}
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error && <ErrorBanner message={t[error]} />}

      <div className="flex flex-wrap items-center gap-3.5">
        <button
          type="button"
          disabled={saving || !form.name.trim() || !form.email.trim()}
          onClick={save}
          className={`${btnPrimary} h-[46px] px-[22px] disabled:opacity-70`}
        >
          {t.saveChanges}
        </button>
        {saved && (
          <span role="status" className="flex items-center gap-1.5 font-semibold text-accent">
            <CheckIcon />
            {t.saved}
          </span>
        )}
      </div>

      <PasswordSection cardClass={card} />
      <DeleteAccountSection cardClass={card} />
    </div>
  );
}
