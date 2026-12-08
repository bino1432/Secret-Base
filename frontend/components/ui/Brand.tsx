import { LogoMarkIcon } from "./Icons";

type LogoMarkProps = { size?: number };

/** Quadrado roxo com o ícone de colunas. */
export function LogoMark({ size = 34 }: LogoMarkProps) {
  return (
    <span
      className="flex shrink-0 items-center justify-center bg-primary text-white"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}
    >
      <LogoMarkIcon size={Math.round(size * 0.53)} />
    </span>
  );
}

/** Logo + nome "Secret Base". */
export function Brand({ size = 34, textClass = "text-[21px]" }: LogoMarkProps & { textClass?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className={`font-display font-bold tracking-[-0.02em] ${textClass}`}>Secret Base</span>
    </span>
  );
}
