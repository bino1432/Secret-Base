"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { btnOutline } from "./styles";

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Quando definido, o conteúdo vira um <form> que chama esta função ao enviar. */
  onSubmit?: () => void;
  role?: "dialog" | "alertdialog";
  maxWidth?: number;
};

/** Janela modal com fundo escurecido. Fecha com Esc ou clicando fora. */
export function Modal({ title, onClose, children, onSubmit, role = "dialog", maxWidth = 460 }: ModalProps) {
  const boxRef = useRef<HTMLDivElement & HTMLFormElement>(null);

  useEffect(() => {
    const first = boxRef.current?.querySelector<HTMLElement>("input, textarea, button");
    first?.focus();
  }, []);

  const className =
    "flex w-full flex-col gap-4 rounded-[18px] border border-line bg-surface p-7 text-fg box-border";

  const content = (
    <>
      <h2 className="m-0 font-display text-[22px] font-bold">{title}</h2>
      {children}
    </>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      {onSubmit ? (
        <form
          ref={boxRef}
          role={role}
          aria-modal="true"
          aria-label={title}
          className={className}
          style={{ maxWidth }}
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          {content}
        </form>
      ) : (
        <div ref={boxRef} role={role} aria-modal="true" aria-label={title} className={className} style={{ maxWidth }}>
          {content}
        </div>
      )}
    </div>
  );
}

type ConfirmDialogProps = {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmDialog({ title, description, confirmLabel, cancelLabel, onConfirm, onClose }: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onClose} role="alertdialog" maxWidth={420}>
      <p className="m-0 -mt-1 text-muted">{description}</p>
      <div className="flex justify-end gap-2.5 pt-2.5">
        <button type="button" onClick={onClose} className={`${btnOutline} h-11`}>
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            onConfirm();
          }}
          className="h-11 cursor-pointer rounded-[10px] border-0 bg-[#B42318] px-[18px] font-semibold text-white transition-colors hover:bg-[#912018] disabled:opacity-70"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
