"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { initials, type Card } from "@/lib/data";
import { useAppState, useT } from "@/lib/store";
import { PencilIcon, TrashIcon } from "@/components/ui/Icons";

/** Id do cartão para o dnd-kit (colunas e cartões compartilham o mesmo DndContext). */
export const cardDndId = (id: number) => `card-${id}`;

const smallIconBtn =
  "flex size-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted transition-colors hover:bg-col hover:text-fg";

const cardClass =
  "flex flex-col gap-2 rounded-xl border border-line bg-surface p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary";

type ViewProps = { card: Card; onEdit?: () => void; onDelete?: () => void };

/** Conteúdo do cartão; também usado na "sombra" que segue o ponteiro durante o arraste. */
export function TaskCardView({ card, onEdit, onDelete }: ViewProps) {
  const t = useT();
  // Por enquanto cada quadro tem um único dono, então o responsável é o usuário logado.
  const who = initials(useAppState().profile?.name ?? "");

  return (
    <>
      {card.tag && (
        <span className="self-start rounded-md bg-soft px-2 py-0.5 text-xs font-semibold text-accent">{card.tag}</span>
      )}
      <p className="m-0 text-sm leading-[1.4] font-semibold break-words">{card.title}</p>
      <div className="flex items-center justify-between">
        <span className="flex size-7 items-center justify-center rounded-full bg-col text-[11px] font-bold text-muted">
          {who}
        </span>
        {onEdit && onDelete && (
          <div className="flex">
            <button type="button" aria-label={`${t.edit}: ${card.title}`} onClick={onEdit} className={smallIconBtn}>
              <PencilIcon size={15} />
            </button>
            <button type="button" aria-label={`${t.delCard}: ${card.title}`} onClick={onDelete} className={smallIconBtn}>
              <TrashIcon size={15} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

/** Sombra do cartão em arraste (DragOverlay). */
export function TaskCardOverlay({ card }: { card: Card }) {
  return (
    <div className={`${cardClass} cursor-grabbing shadow-lg`}>
      <TaskCardView card={card} />
    </div>
  );
}

type TaskCardProps = { card: Card; columnId: number; onEdit: () => void; onDelete: () => void };

/**
 * Cartão arrastável. Mouse e toque arrastam pelo cartão todo; no teclado, foque o cartão e use
 * Espaço + setas. Os botões de dentro não iniciam o arraste (o dnd-kit só ativa pelo próprio cartão).
 */
export default function TaskCard({ card, columnId, onEdit, onDelete }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: cardDndId(card.id),
    data: { type: "card", columnId },
  });

  return (
    <article
      ref={(node) => {
        setNodeRef(node);
        setActivatorNodeRef(node);
      }}
      {...attributes}
      {...listeners}
      aria-label={card.title}
      className={`${cardClass} cursor-grab active:cursor-grabbing`}
      style={{ transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
    >
      <TaskCardView card={card} onEdit={onEdit} onDelete={onDelete} />
    </article>
  );
}
