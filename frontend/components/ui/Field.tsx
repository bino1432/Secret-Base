import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { fieldLabel, inputBase } from "./styles";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; inputClassName?: string };

export function TextField({ label, inputClassName = "h-11", ...input }: TextFieldProps) {
  return (
    <label className={fieldLabel}>
      {label}
      <input {...input} className={`${inputBase} ${inputClassName}`} />
    </label>
  );
}

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

export function TextAreaField({ label, rows = 3, ...textarea }: TextAreaFieldProps) {
  return (
    <label className={fieldLabel}>
      {label}
      <textarea {...textarea} rows={rows} className={`${inputBase} resize-y py-2.5`} />
    </label>
  );
}
