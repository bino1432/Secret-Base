"use client";

import {
  closestCenter,
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, horizontalListSortingStrategy, SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, errorKey, isStatus, type ErrorKey } from "@/lib/api";
import { projectInitial, type Card, type Column, type Project } from "@/lib/data";
import { useT } from "@/lib/store";
import { ChevronLeftIcon, GripIcon, PencilIcon, PlusIcon } from "@/components/ui/Icons";
import { ConfirmDialog } from "@/components/ui/Modal";
import { ErrorBanner, Loading } from "@/components/ui/Status";
import { btnGhost, btnOutline, btnPrimary } from "@/components/ui/styles";
import ProjectModal from "@/components/projects/ProjectModal";
import BoardColumn, { columnDndId } from "./BoardColumn";
import CardModal from "./CardModal";
import { TaskCardOverlay } from "./TaskCard";

type ModalState =
  | { kind: "project" }
  | { kind: "card"; columnId: number; card: Card }
  | { kind: "deleteColumn"; column: Column }
  | null;

/** "card-12" → { kind: "card", id: 12 }; "col-3" → { kind: "col", id: 3 }. */
function parseDndId(id: UniqueIdentifier) {
  const [kind, raw] = String(id).split("-");
  return { kind: kind as "card" | "col", id: Number(raw) };
}

const columnOfCard = (project: Project, cardId: number) =>
  project.columns.find((col) => col.cards.some((k) => k.id === cardId));

function mapColumn(project: Project, columnId: number, fn: (col: Column) => Column): Project {
  return { ...project, columns: project.columns.map((col) => (col.id === columnId ? fn(col) : col)) };
}

/**
 * Coluna arrastada só "enxerga" outras colunas. Cartão prefere o cartão sob o ponteiro, depois a
 * coluna sob o ponteiro; sem ponteiro (teclado) usa o mais próximo.
 */
const collisionDetection: CollisionDetection = (args) => {
  if (args.active.data.current?.type === "column") {
    return closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter((c) => c.data.current?.type === "column"),
    });
  }
  const hits = pointerWithin(args);
  if (hits.length) {
    const cards = hits.filter((hit) => String(hit.id).startsWith("card-"));
    return cards.length ? cards : hits;
  }
  return closestCorners(args);
};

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
  const [modal, setModal] = useState<ModalState>(null);
  /** Item em arraste ("card-12" / "col-3"). */
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  /** Quadro como estava ao começar o arraste: para desfazer (Esc) e saber se algo mudou. */
  const dragStart = useRef<Project | null>(null);

  const sensors = useSensors(
    // Mouse: só começa a arrastar depois de 5px, para cliques nos botões continuarem funcionando.
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // Toque: segurar 200ms para arrastar; um toque rápido ainda rola a página.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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

  // ---- Arrastar e soltar -------------------------------------------------
  // Cartão indo para outra coluna: muda no estado já durante o arraste (onDragOver), para a coluna
  // de destino abrir espaço. A ordem final e a chamada à API ficam para o onDragEnd.

  const dndName = (id: UniqueIdentifier | undefined) => {
    if (id === undefined) return "";
    const { kind, id: n } = parseDndId(id);
    if (kind === "col") return project.columns.find((col) => col.id === n)?.title ?? "";
    return project.columns.flatMap((col) => col.cards).find((k) => k.id === n)?.title ?? "";
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => t.dndPick(dndName(active.id)),
    onDragOver: ({ over }) => (over ? t.dndOver(dndName(over.id)) : undefined),
    onDragEnd: ({ active }) => t.dndDrop(dndName(active.id)),
    onDragCancel: () => t.dndCancel,
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    dragStart.current = project;
    setActiveId(active.id);
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const a = parseDndId(active.id);
    if (a.kind !== "card") return;
    const o = parseDndId(over.id);
    setProject((p) => {
      if (!p) return p;
      const from = columnOfCard(p, a.id);
      const to = o.kind === "col" ? p.columns.find((col) => col.id === o.id) : columnOfCard(p, o.id);
      if (!from || !to || from.id === to.id) return p;
      const card = from.cards.find((k) => k.id === a.id)!;
      const index = o.kind === "card" ? to.cards.findIndex((k) => k.id === o.id) : to.cards.length;
      return {
        ...p,
        columns: p.columns.map((col) => {
          if (col.id === from.id) return { ...col, cards: col.cards.filter((k) => k.id !== a.id) };
          if (col.id === to.id) return { ...col, cards: [...col.cards.slice(0, index), card, ...col.cards.slice(index)] };
          return col;
        }),
      };
    });
  };

  const onDragCancel = () => {
    if (dragStart.current) setProject(dragStart.current);
    dragStart.current = null;
    setActiveId(null);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const before = dragStart.current;
    dragStart.current = null;
    setActiveId(null);
    if (!before) return;
    if (!over) {
      setProject(before);
      return;
    }
    const a = parseDndId(active.id);
    const o = parseDndId(over.id);

    if (a.kind === "col") {
      const from = project.columns.findIndex((col) => col.id === a.id);
      const overColumnId = o.kind === "col" ? o.id : columnOfCard(project, o.id)?.id;
      const to = project.columns.findIndex((col) => col.id === overColumnId);
      if (from < 0 || to < 0 || from === to) return;
      setProject({ ...project, columns: arrayMove(project.columns, from, to) });
      run(async () => {
        await api.moveColumn(a.id, to);
      });
      return;
    }

    const column = columnOfCard(project, a.id);
    if (!column) return;
    const from = column.cards.findIndex((k) => k.id === a.id);
    const overIndex = o.kind === "card" ? column.cards.findIndex((k) => k.id === o.id) : -1;
    const to = overIndex >= 0 ? overIndex : from;
    if (to !== from) setProject(mapColumn(project, column.id, (col) => ({ ...col, cards: arrayMove(col.cards, from, to) })));

    const original = columnOfCard(before, a.id);
    const originalIndex = original?.cards.findIndex((k) => k.id === a.id);
    if (original?.id === column.id && originalIndex === to) return;
    // Mostrou a mudança na hora; agora salva (se falhar, run() recarrega o quadro do servidor).
    run(async () => {
      await api.moveCard(a.id, column.id, to);
    });
  };

  const activeCard =
    activeId !== null && parseDndId(activeId).kind === "card"
      ? project.columns.flatMap((col) => col.cards).find((k) => k.id === parseDndId(activeId).id)
      : undefined;
  const activeCardColumnId = activeCard ? columnOfCard(project, activeCard.id)?.id : undefined;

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

      <DndContext
        id="board-dnd"
        sensors={sensors}
        collisionDetection={collisionDetection}
        accessibility={{ announcements, screenReaderInstructions: { draggable: t.dndInstructions } }}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={onDragCancel}
      >
        <div className="flex items-start gap-4 overflow-x-auto pb-4">
          <SortableContext items={project.columns.map((col) => columnDndId(col.id))} strategy={horizontalListSortingStrategy}>
            {project.columns.map((column) => (
              <BoardColumn
                key={column.id}
                column={column}
                isDropTarget={activeCardColumnId === column.id}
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
                onEditCard={(card) => setModal({ kind: "card", columnId: column.id, card })}
                onDeleteCard={(card) => deleteCard(column.id, card.id)}
              />
            ))}
          </SortableContext>
          <button
            type="button"
            onClick={addColumn}
            className="flex h-14 flex-[0_0_260px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-transparent font-semibold text-muted transition-colors hover:border-primary hover:text-fg"
          >
            <PlusIcon />
            {t.addColumn}
          </button>
        </div>
        <DragOverlay>{activeCard ? <TaskCardOverlay card={activeCard} /> : null}</DragOverlay>
      </DndContext>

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
