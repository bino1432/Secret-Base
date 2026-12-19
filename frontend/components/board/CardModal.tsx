"use client";

import { useState } from "react";
import type { Card } from "@/lib/data";
import { LIMITS } from "@/lib/limits";
import { useT } from "@/lib/store";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { btnOutline, btnPrimary } from "@/components/ui/styles";

type CardModalProps = {
  card: Card;
  onSave: (changes: Pick<Card, "title" | "desc" | "tag">) => void | Promise<void>;
  onDelete: () => void;
  onClose: () => void;
};

export default function CardModal({ card, onSave, onDelete, onClose }: CardModalProps) {
  const t = useT();
  const [form, setForm] = useState({ title: card.title, desc: card.desc, tag: card.tag });
  const [saving, setSaving] = useState(false);

  return (
    <Modal
      title={t.editCard}
      maxWidth={480}
      onClose={onClose}
      onSubmit={() => {
        const title = form.title.trim();
        if (!title || saving) return;
        setSaving(true);
        onSave({ title, desc: form.desc, tag: form.tag.trim() });
      }}
    >
      <TextField label={t.title} required maxLength={LIMITS.cardTitle} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <TextAreaField label={t.description} rows={4} maxLength={LIMITS.cardDesc} value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} />
      <TextField label={t.tag} maxLength={LIMITS.cardTag} value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} />
      <div className="flex flex-wrap justify-between gap-2.5 pt-1.5">
        <button
          type="button"
          onClick={onDelete}
          className="h-11 cursor-pointer rounded-[10px] border-0 bg-transparent px-3.5 font-semibold text-danger hover:bg-col"
        >
          {t.delCard}
        </button>
        <div className="flex gap-2.5">
          <button type="button" onClick={onClose} className={`${btnOutline} h-11`}>
            {t.cancel}
          </button>
          <button type="submit" disabled={saving} className={`${btnPrimary} h-11 px-5 disabled:opacity-70`}>
            {t.save}
          </button>
        </div>
      </div>
    </Modal>
  );
}
