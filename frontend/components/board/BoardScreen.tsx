"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { initials, newId, projectInitial, type Card, type Column, type Project } from "@/lib/data";
import { updateProject, useAppState, useHydrated, useT } from "@/lib/store";
import { ChevronLeftIcon, GripIcon, PencilIcon, PlusIcon } from "@/components/ui/Icons";
import { ConfirmDialog } from "@/components/ui/Modal";
import { btnGhost, btnOutline, btnPrimary } from "@/components/ui/styles";
import ProjectModal from "@/components/projects/ProjectModal";
import BoardColumn from "./BoardColumn";
import CardModal from "./CardModal";

type ModalState =
  | { kind: "project" }
  | { kind: "card"; columnId: string; card: Card }
  | { kind: "deleteColumn"; column: Column }
  | null;

/** Remove o cartão de onde estiver e o insere na coluna de destino (antes de `beforeId`, ou no fim). */
function moveCard(project: Project, cardId: string, toColumnId: string, beforeId: string | null): Project {
  let moving: Card | undefined;
  const stripped = project.columns.map((col) => {
    const hit = col.cards.find((k) => k.id === cardId);
    if (!hit) return col;
    moving = hit;
    return { ...col, cards: col.cards.filter((k) => k.id !== cardId) };
  });
  if (!moving) return project;
  const card = moving;
  return {
    ...project,
    columns: stripped.map((col) => {
      if (col.id !== toColumnId) return col;
      const cards = [...col.cards];
      const index = beforeId ? cards.findIndex((k) => k.id === beforeId) : -1;
      if (index > -1) cards.splice(index, 0, card);
      else cards.push(card);
      return { ...col, cards };
    }),
  };
}

function mapColumn(project: Project, columnId: string, fn: (col: Column) => Column): Project {
  return { ...project, columns: project.columns.map((col) => (col.id === columnId ? fn(col) : col)) };
}

export default function BoardScreen() {
  const t = useT();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const hydrated = useHydrated();
  const { projects, profile } = useAppState();
  const project = projects.find((p) => p.id === id);

  const [rename, setRename] = useState<{ columnId: string; draft: string } | null>(null);
  const [newCard, setNewCard] = useState<{ columnId: string; draft: string } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumnId, setOverColumnId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  // Projeto inexistente (ou excluído): volta para a lista.
  useEffect(() => {
    if (hydrated && !project) router.replace("/projetos");
  }, [hydrated, project, router]);

  if (!project) return null;

  const update = (fn: (p: Project) => Project) => updateProject(project.id, fn);
  const closeModal = () => setModal(null);

  const saveRename = () => {
    if (!rename) return;
    const title = rename.draft.trim();
    if (title) update((p) => mapColumn(p, rename.columnId, (col) => ({ ...col, title })));
    setRename(null);
  };

  const addCard = () => {
    if (!newCard) return;
    const title = newCard.draft.trim();
    if (!title) {
      setNewCard(null);
      return;
    }
    const card: Card = { id: newId("k"), title, desc: "", tag: "", who: initials(profile.name) };
    update((p) => mapColumn(p, newCard.columnId, (col) => ({ ...col, cards: [...col.cards, card] })));
    setNewCard({ columnId: newCard.columnId, draft: "" });
  };

  const addColumn = () => {
    const columnId = newId("c");
    update((p) => ({ ...p, columns: [...p.columns, { id: columnId, title: t.newColumn, cards: [] }] }));
    setRename({ columnId, draft: t.newColumn });
  };

  const deleteCard = (columnId: string, cardId: string) =>
    update((p) => mapColumn(p, columnId, (col) => ({ ...col, cards: col.cards.filter((k) => k.id !== cardId) })));

  const endDrag = () => {
    setDraggingId(null);
    setOverColumnId(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <Link href="/projetos" className={`${btnGhost} h-10 self-start pr-2.5 pl-1 no-underline`}>
        <ChevronLeftIcon />
        {t.projects}
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <div
            className="flex size-11 flex-none items-center justify-center rounded-xl font-display text-xl font-bold text-white"
            style={{ background: project.color }}
          >
            {projectInitial(project.name)}
          </div>
          <div className="min-w-0">
            <h1 className="m-0 font-display text-[28px] font-bold tracking-[-0.02em]">{project.name}</h1>
            <p className="m-0 mt-0.5 text-muted">{project.desc}</p>
          </div>
        </div>
        <div className="flex gap-2.5">
          <button type="button" onClick={() => setModal({ kind: "project" })} className={`${btnOutline} h-11 bg-surface`}>
            <PencilIcon />
            {t.editProject}
          </button>
          <button type="button" onClick={addColumn} className={`${btnPrimary} h-11`}>
            <PlusIcon />
            {t.addColumn}
          </button>
        </div>
      </div>

      <p className="m-0 flex items-center gap-2 text-sm text-muted">
        <GripIcon />
        {t.dragHint}
      </p>

      <div className="flex items-start gap-4 overflow-x-auto pb-4">
        {project.columns.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            draggingCardId={draggingId}
            isDropTarget={draggingId !== null && overColumnId === column.id}
            titleDraft={rename?.columnId === column.id ? rename.draft : null}
            cardDraft={newCard?.columnId === column.id ? newCard.draft : null}
            onTitleDraftChange={(draft) => setRename({ columnId: column.id, draft })}
            onStartRename={() => setRename({ columnId: column.id, draft: column.title })}
            onSaveRename={saveRename}
            onCancelRename={() => setRename(null)}
            onDelete={() => setModal({ kind: "deleteColumn", column })}
            onCardDraftChange={(draft) => setNewCard({ columnId: column.id, draft })}
            onStartAddCard={() => setNewCard({ columnId: column.id, draft: "" })}
            onAddCard={addCard}
            onCancelAddCard={() => setNewCard(null)}
            onDragOverColumn={() => {
              if (overColumnId !== column.id) setOverColumnId(column.id);
            }}
            onDropCard={(beforeId) => {
              if (draggingId) update((p) => moveCard(p, draggingId, column.id, beforeId));
              endDrag();
            }}
            onCardDragStart={(card) => setDraggingId(card.id)}
            onCardDragEnd={endDrag}
            onEditCard={(card) => setModal({ kind: "card", columnId: column.id, card })}
            onDeleteCard={(card) => deleteCard(column.id, card.id)}
          />
        ))}
        <button
          type="button"
          onClick={addColumn}
          className="flex h-14 flex-[0_0_260px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-transparent font-semibold text-muted transition-colors hover:border-primary hover:text-fg"
        >
          <PlusIcon />
          {t.addColumn}
        </button>
      </div>

      {modal?.kind === "project" && (
        <ProjectModal
          mode="edit"
          initial={{ name: project.name, desc: project.desc, color: project.color }}
          onClose={closeModal}
          onSave={(form) => {
            update((p) => ({ ...p, ...form }));
            closeModal();
          }}
        />
      )}

      {modal?.kind === "card" && (
        <CardModal
          card={modal.card}
          onClose={closeModal}
          onSave={(changes) => {
            update((p) =>
              mapColumn(p, modal.columnId, (col) => ({
                ...col,
                cards: col.cards.map((k) => (k.id === modal.card.id ? { ...k, ...changes } : k)),
              })),
            );
            closeModal();
          }}
          onDelete={() => {
            deleteCard(modal.columnId, modal.card.id);
            closeModal();
          }}
        />
      )}

      {modal?.kind === "deleteColumn" && (
        <ConfirmDialog
          title={t.delColQ}
          description={t.delColD}
          confirmLabel={t.del}
          cancelLabel={t.cancel}
          onClose={closeModal}
          onConfirm={() => {
            update((p) => ({ ...p, columns: p.columns.filter((col) => col.id !== modal.column.id) }));
            closeModal();
          }}
        />
      )}
    </div>
  );
}
