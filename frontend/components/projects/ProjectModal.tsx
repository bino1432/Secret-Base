"use client";

import { useState } from "react";
import { SWATCHES, type ProjectInput } from "@/lib/data";
import { LIMITS } from "@/lib/limits";
import { useT } from "@/lib/store";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { btnOutline, btnPrimary } from "@/components/ui/styles";

type ProjectForm = ProjectInput;

type ProjectModalProps = {
  mode: "new" | "edit";
  initial?: ProjectForm;
  onSave: (form: ProjectForm) => void | Promise<void>;
  onClose: () => void;
};

export default function ProjectModal({ mode, initial, onSave, onClose }: ProjectModalProps) {
  const t = useT();
  const [form, setForm] = useState<ProjectForm>(initial ?? { name: "", desc: "", color: SWATCHES[0] });
  // Evita criar o projeto duas vezes com cliques repetidos enquanto a API responde.
  const [saving, setSaving] = useState(false);
  const title = mode === "edit" ? t.editProject : t.newProject;

  return (
    <Modal
      title={title}
      onClose={onClose}
      onSubmit={() => {
        const name = form.name.trim();
        if (!name || saving) return;
        setSaving(true);
        onSave({ ...form, name });
      }}
    >
      <TextField label={t.name} required maxLength={LIMITS.projectName} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <TextAreaField label={t.description} maxLength={LIMITS.projectDesc} value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="pb-2 text-sm font-medium">{t.color}</legend>
        <div className="flex flex-wrap gap-2.5">
          {SWATCHES.map((hex) => {
            const on = form.color === hex;
            return (
              <button
                key={hex}
                type="button"
                aria-label={`${t.color} ${hex}`}
                aria-pressed={on}
                onClick={() => setForm({ ...form, color: hex })}
                className="size-9 cursor-pointer rounded-full border-[3px] outline-2 -outline-offset-[5px] outline-surface"
                style={{ background: hex, borderColor: on ? "var(--text)" : "transparent", outlineStyle: "solid" }}
              />
            );
          })}
        </div>
      </fieldset>
      <div className="flex justify-end gap-2.5 pt-1.5">
        <button type="button" onClick={onClose} className={`${btnOutline} h-11`}>
          {t.cancel}
        </button>
        <button type="submit" disabled={saving} className={`${btnPrimary} h-11 px-5 disabled:opacity-70`}>
          {t.save}
        </button>
      </div>
    </Modal>
  );
}
