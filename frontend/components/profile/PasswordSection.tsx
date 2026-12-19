"use client";

import { useState } from "react";
import { api, errorKey, isStatus, type ErrorKey } from "@/lib/api";
import { LIMITS, passwordTooLong } from "@/lib/limits";
import { setSession, useT } from "@/lib/store";
import { TextField } from "@/components/ui/Field";
import { CheckIcon } from "@/components/ui/Icons";
import { ErrorBanner } from "@/components/ui/Status";
import { btnPrimary } from "@/components/ui/styles";

type FormError = "errPw" | "errPwLong" | "errPw2" | ErrorKey;
const EMPTY = { current: "", next: "", confirm: "" };

/** Trocar senha. O back-end encerra as outras sessões e devolve um token novo para esta. */
export default function PasswordSection({ cardClass }: { cardClass: string }) {
  const t = useT();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<FormError | null>(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setError(null);
    setDone(false);
  };

  const submit = async () => {
    if (form.next.length < LIMITS.passwordMin) return setError("errPw");
    if (passwordTooLong(form.next)) return setError("errPwLong");
    if (form.next !== form.confirm) return setError("errPw2");
    setSaving(true);
    try {
      const session = await api.changePassword(form.current, form.next);
      setSession(session.token, session.profile);
      setForm(EMPTY);
      setDone(true);
    } catch (err) {
      setError(isStatus(err, 403) ? "errPwCurrent" : errorKey(err));
    }
    setSaving(false);
  };

  return (
    <form
      className={`${cardClass} gap-4`}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <h2 className="m-0 text-lg font-bold">{t.changePasswordTitle}</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        <TextField
          label={t.currentPassword}
          type="password"
          autoComplete="current-password"
          required
          maxLength={LIMITS.passwordMax}
          value={form.current}
          onChange={set("current")}
        />
        <TextField
          label={t.newPassword}
          type="password"
          autoComplete="new-password"
          required
          maxLength={LIMITS.passwordMax}
          value={form.next}
          onChange={set("next")}
        />
        <TextField
          label={t.confirmNewPassword}
          type="password"
          autoComplete="new-password"
          required
          maxLength={LIMITS.passwordMax}
          value={form.confirm}
          onChange={set("confirm")}
        />
      </div>
      <p className="m-0 -mt-1.5 text-[13px] text-muted">{t.pwHint}</p>
      {error && <ErrorBanner message={t[error]} />}
      <div className="flex flex-wrap items-center gap-3.5">
        <button
          type="submit"
          disabled={saving || !form.current || !form.next}
          className={`${btnPrimary} h-[46px] self-start px-[22px] disabled:opacity-70`}
        >
          {t.changePasswordBtn}
        </button>
        {done && (
          <span role="status" className="flex items-center gap-1.5 font-semibold text-accent">
            <CheckIcon />
            {t.pwChanged}
          </span>
        )}
      </div>
    </form>
  );
}
