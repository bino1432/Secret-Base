"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, errorKey, isStatus, type ErrorKey } from "@/lib/api";
import { projectInitial, type Card, type Column, type Project } from "@/lib/data";
import { useT } from "@/lib/store";
import { ChevronLeftIcon, GripIcon, PencilIcon, PlusIcon } from "@/components/ui/Icons";
import { ConfirmDialog } from "@/components/ui/Modal";
import { ErrorBanner, Loading } from "@/components/ui/Status";
import { btnGhost, btnOutline, btnPrimary } from "@/components/ui/styles";
import ProjectModal from "@/components/projects/ProjectModal";
import BoardColumn from "./BoardColumn";
import CardModal from "./CardModal";

type ModalState =
  | { kind: "project" }
  | { kind: "card"; columnId: number; card: Card }
  | { kind: "deleteColumn"; column: Column }
  | null;

/** Remove o cartão de onde estiver e o insere na coluna de destino (antes de `beforeId`, ou no fim). */
function moveCard(project: Project, cardId: number, toColumnId: number, beforeId: number | null): Project {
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

function mapColumn(project: Project, columnId: number, fn: (col: Column) => Column): Project {
  return { ...project, columns: project.columns.map((col) => (col.id === columnId ? fn(col) : col)) };
}

export default function BoardScreen() {
  const t = useT();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [rename, setRename] = useState<{ columnId: number; draft: string } | null>(null);
  const [newCard, setNewCard] = useState<{ columnId: number; draft: string } | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [overColumnId, setOverColumnId] = useState<number | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getProject(id)
      .then((loaded) => {
        if (!cancelled) setProject(loaded);
      })
      .catch((err) => {
        if (cancelled) return;
        // Projeto inexistente (ou de outra pessoa): volta para a lista.
        if (isStatus(err, 404) || isStatus(err, 400) || Number.isNaN(id)) router.replace("/projetos");
        else setError("errLoad");
      });
    return () => {
      cancelled = true;
    };
  }, [id, router, attempt]);

  const reload = () => {
    setError(null);
    setAttempt((n) => n + 1);
  };

  if (!project) {
    return error ? <ErrorBanner message={t[error]} onRetry={reload} /> : <Loading />;
  }

  const update = (fn: (p: Project) => Project) => setProject((p) => (p ? fn(p) : p));
  const closeModal = () => setModal(null);

  /** Chama a API; se falhar, mostra o erro e recarrega o quadro para ficar igual ao servidor. */
  const run = async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(errorKey(err));
      setAttempt((n) => n + 1);
    }
  };

  const saveRename = () => {
    if (!rename) return;
    const title = rename.draft.trim();
    const column = project.columns.find((col) => col.id === rename.columnId);
    setRename(null);
    if (!title || title === column?.title) return;
    update((p) => mapColumn(p, rename.columnId, (col) => ({ ...col, title })));
    run(async () => {
      await api.renameColumn(rename.columnId, title);
    });
  };

  const addCard = () => {
    if (!newCard) return;
    const title = newCard.draft.trim();
    if (!title) {
      setNewCard(null);
      return;
    }
    setNewCard({ columnId: newCard.columnId, draft: "" });
    run(async () => {
      const card = await api.createCard(newCard.columnId, title);
      update((p) => mapColumn(p, newCard.columnId, (col) => ({ ...col, cards: [...col.cards, card] })));
    });
  };

  const addColumn = () =>
    run(async () => {
      const column = await api.createColumn(project.id, t.newColumn);
      update((p) => ({ ...p, columns: [...p.columns, column] }));
      setRename({ columnId: column.id, draft: column.title });
    });

  const deleteCard = (columnId: number, cardId: number) => {
    update((p) => mapColumn(p, columnId, (col) => ({ ...col, cards: col.cards.filter((k) => k.id !== cardId) })));
    run(() => api.deleteCard(cardId));
  };

  const dropCard = (cardId: number, toColumnId: number, beforeId: number | null) => {
    if (beforeId === cardId) return;
    const moved = moveCard(project, cardId, toColumnId, beforeId);
    const position = moved.columns.find((col) => col.id === toColumnId)?.cards.findIndex((k) => k.id === cardId) ?? -1;
    if (position < 0) return;
    // Mostra a mudança na hora e salva em seguida.
    setProject(moved);
    run(async () => {
      await api.moveCard(cardId, toColumnId, position);
    });
  };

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

      {error && <ErrorBanner message={t[error]} />}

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
              if (draggingId !== null) dropCard(draggingId, column.id, beforeId);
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
          onSave={async (form) => {
            await run(async () => {
              setProject(await api.updateProject(project.id, form));
            });
            closeModal();
          }}
        />
      )}

      {modal?.kind === "card" && (
        <CardModal
          card={modal.card}
          onClose={closeModal}
          onSave={async (changes) => {
            await run(async () => {
              const saved = await api.updateCard(modal.card.id, changes);
              update((p) =>
                mapColumn(p, modal.columnId, (col) => ({
                  ...col,
                  cards: col.cards.map((k) => (k.id === saved.id ? saved : k)),
                })),
              );
            });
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
          onConfirm={async () => {
            await run(async () => {
              await api.deleteColumn(modal.column.id);
              update((p) => ({ ...p, columns: p.columns.filter((col) => col.id !== modal.column.id) }));
            });
            closeModal();
          }}
        />
      )}
    </div>
  );
}
