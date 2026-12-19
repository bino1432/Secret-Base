"use client";

import { useState } from "react";
import { api, errorKey, isStatus, type ErrorKey } from "@/lib/api";
import { LIMITS } from "@/lib/limits";
import { logout, useT } from "@/lib/store";
import { TextField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { btnOutline } from "@/components/ui/styles";

const dangerBtn =
  "h-11 cursor-pointer rounded-[10px] border-0 bg-[#B42318] px-[18px] font-semibold text-white transition-colors hover:bg-[#912018] disabled:opacity-70";

/** Excluir a conta (pede a senha). Depois disso o usuário é deslogado e vai para /entrar. */
export default function DeleteAccountSection({ cardClass }: { cardClass: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<ErrorKey | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    setOpen(false);
    setPassword("");
    setError(null);
  };

  return (
    <section className={`${cardClass} gap-3`}>
      <h2 className="m-0 text-lg font-bold text-danger">{t.deleteAccountTitle}</h2>
      <p className="m-0 text-muted">{t.deleteAccountD}</p>
      <button type="button" onClick={() => setOpen(true)} className={`${dangerBtn} self-start`}>
        {t.deleteAccountBtn}
      </button>

      {open && (
        <Modal
          title={t.deleteAccountQ}
          role="alertdialog"
          maxWidth={440}
          onClose={close}
          onSubmit={async () => {
            if (!password || busy) return;
            setBusy(true);
            setError(null);
            try {
              await api.deleteAccount(password);
              logout();
            } catch (err) {
              setError(isStatus(err, 403) ? "errPwCurrent" : errorKey(err));
              setBusy(false);
            }
          }}
        >
          <p className="m-0 -mt-1 text-muted">{t.deleteAccountD}</p>
          <TextField
            label={t.deleteAccountConfirm}
            type="password"
            autoComplete="current-password"
            required
            maxLength={LIMITS.passwordMax}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
          />
          {error && (
            <p role="alert" className="m-0 text-sm font-semibold text-danger">
              {t[error]}
            </p>
          )}
          <div className="flex justify-end gap-2.5 pt-1.5">
            <button type="button" onClick={close} className={`${btnOutline} h-11`}>
              {t.cancel}
            </button>
            <button type="submit" disabled={busy || !password} className={dangerBtn}>
              {t.deleteAccountBtn}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
