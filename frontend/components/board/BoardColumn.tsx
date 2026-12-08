"use client";

import type { Card, Column } from "@/lib/data";
import { useT } from "@/lib/store";
import { CheckIcon, PencilIcon, PlusIcon, TrashIcon } from "@/components/ui/Icons";
import { btnGhost } from "@/components/ui/styles";
import TaskCard from "./TaskCard";

type BoardColumnProps = {
  column: Column;
  draggingCardId: string | null;
  isDropTarget: boolean;
  /** Texto em edição do título (null = não está renomeando). */
  titleDraft: string | null;
  /** Texto do novo cartão (null = formulário fechado). */
  cardDraft: string | null;
  onTitleDraftChange: (value: string) => void;
  onStartRename: () => void;
  onSaveRename: () => void;
  onCancelRename: () => void;
  onDelete: () => void;
  onCardDraftChange: (value: string) => void;
  onStartAddCard: () => void;
  onAddCard: () => void;
  onCancelAddCard: () => void;
  onDragOverColumn: () => void;
  onDropCard: (beforeCardId: string | null) => void;
  onCardDragStart: (card: Card) => void;
  onCardDragEnd: () => void;
  onEditCard: (card: Card) => void;
  onDeleteCard: (card: Card) => void;
};

const smallIconBtn =
  "flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted transition-colors hover:bg-surface hover:text-fg";

export default function BoardColumn(props: BoardColumnProps) {
  const t = useT();
  const { column, titleDraft, cardDraft } = props;

  return (
    <section
      aria-label={column.title}
      onDragOver={(e) => {
        e.preventDefault();
        props.onDragOverColumn();
      }}
      onDrop={(e) => {
        e.preventDefault();
        props.onDropCard(null);
      }}
      className="box-border flex min-h-[200px] flex-[0_0_300px] flex-col gap-2.5 rounded-2xl border-2 border-dashed bg-col p-3 transition-colors"
      style={{ borderColor: props.isDropTarget ? "var(--primary)" : "transparent" }}
    >
      {titleDraft === null ? (
        <div className="flex items-center gap-1.5 pl-1">
          <h2 className="m-0 min-w-0 flex-1 truncate text-[15px] font-bold">{column.title}</h2>
          <span className="box-border flex h-6 min-w-6 items-center justify-center rounded-full bg-surface px-1.5 text-xs font-semibold text-muted">
            {column.cards.length}
          </span>
          <button type="button" aria-label={`${t.rename}: ${column.title}`} onClick={props.onStartRename} className={smallIconBtn}>
            <PencilIcon />
          </button>
          <button type="button" aria-label={`${t.delColumn}: ${column.title}`} onClick={props.onDelete} className={smallIconBtn}>
            <TrashIcon />
          </button>
        </div>
      ) : (
        <div className="flex gap-1.5">
          <input
            aria-label={t.rename}
            autoFocus
            value={titleDraft}
            onChange={(e) => props.onTitleDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                props.onSaveRename();
              }
              if (e.key === "Escape") props.onCancelRename();
            }}
            className="box-border h-10 min-w-0 flex-1 rounded-lg border-2 border-primary bg-surface px-2.5 font-semibold text-fg outline-none"
          />
          <button
            type="button"
            aria-label={t.save}
            onClick={props.onSaveRename}
            className="flex size-10 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary text-white hover:bg-primary-hover"
          >
            <CheckIcon />
          </button>
        </div>
      )}

      {column.cards.map((card) => (
        <TaskCard
          key={card.id}
          card={card}
          dragging={props.draggingCardId === card.id}
          onDragStart={() => props.onCardDragStart(card)}
          onDragEnd={props.onCardDragEnd}
          onDropBefore={() => props.onDropCard(card.id)}
          onEdit={() => props.onEditCard(card)}
          onDelete={() => props.onDeleteCard(card)}
        />
      ))}

      {cardDraft !== null ? (
        <div className="flex flex-col gap-2">
          <input
            aria-label={t.cardTitlePh}
            placeholder={t.cardTitlePh}
            autoFocus
            value={cardDraft}
            onChange={(e) => props.onCardDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                props.onAddCard();
              }
              if (e.key === "Escape") props.onCancelAddCard();
            }}
            className="box-border h-[42px] rounded-[10px] border-2 border-primary bg-surface px-3 text-fg outline-none"
          />
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={props.onAddCard}
              className="h-10 cursor-pointer rounded-lg border-0 bg-primary px-3.5 font-semibold text-white hover:bg-primary-hover"
            >
              {t.add}
            </button>
            <button type="button" onClick={props.onCancelAddCard} className={`${btnGhost} h-10 px-3`}>
              {t.cancel}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={props.onStartAddCard} className={`${btnGhost} h-10`}>
          <PlusIcon size={16} />
          {t.addCard}
        </button>
      )}
    </section>
  );
}
