"use client";

import type { DragEvent } from "react";
import { initials, type Card } from "@/lib/data";
import { useAppState, useT } from "@/lib/store";
import { PencilIcon, TrashIcon } from "@/components/ui/Icons";

type TaskCardProps = {
  card: Card;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  /** Soltar outro cartão em cima deste: insere antes dele. */
  onDropBefore: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

const smallIconBtn =
  "flex size-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted transition-colors hover:bg-col hover:text-fg";

export default function TaskCard({ card, dragging, onDragStart, onDragEnd, onDropBefore, onEdit, onDelete }: TaskCardProps) {
  const t = useT();
  // Por enquanto cada quadro tem um único dono, então o responsável é o usuário logado.
  const who = initials(useAppState().profile?.name ?? "");

  return (
    <article
      draggable
      onDragStart={(e: DragEvent) => {
        e.dataTransfer.setData("text/plain", String(card.id));
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onDropBefore();
      }}
      className="flex cursor-grab flex-col gap-2 rounded-xl border border-line bg-surface p-3 transition-opacity active:cursor-grabbing"
      style={{ opacity: dragging ? 0.4 : 1 }}
    >
      {card.tag && (
        <span className="self-start rounded-md bg-soft px-2 py-0.5 text-xs font-semibold text-accent">{card.tag}</span>
      )}
      <p className="m-0 text-sm leading-[1.4] font-semibold">{card.title}</p>
      <div className="flex items-center justify-between">
        <span className="flex size-7 items-center justify-center rounded-full bg-col text-[11px] font-bold text-muted">
          {who}
        </span>
        <div className="flex">
          <button type="button" aria-label={`${t.edit}: ${card.title}`} onClick={onEdit} className={smallIconBtn}>
            <PencilIcon size={15} />
          </button>
          <button type="button" aria-label={`${t.delCard}: ${card.title}`} onClick={onDelete} className={smallIconBtn}>
            <TrashIcon size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
