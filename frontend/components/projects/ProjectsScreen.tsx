"use client";

import { useEffect, useState } from "react";
import { api, errorKey, type ErrorKey } from "@/lib/api";
import type { Project, ProjectInput } from "@/lib/data";
import { useT } from "@/lib/store";
import { PlusIcon, SearchIcon } from "@/components/ui/Icons";
import { ConfirmDialog } from "@/components/ui/Modal";
import { ErrorBanner, Loading } from "@/components/ui/Status";
import { btnPrimary } from "@/components/ui/styles";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";

type ModalState = { kind: "new" } | { kind: "edit"; project: Project } | { kind: "delete"; project: Project } | null;

export default function ProjectsScreen() {
  const t = useT();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<ModalState>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .listProjects()
      .then((list) => {
        if (!cancelled) setProjects(list);
      })
      .catch(() => {
        if (!cancelled) setError("errLoad");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = () => {
    setError(null);
    setAttempt((n) => n + 1);
  };

  /** Roda a chamada à API; se falhar, mostra o erro. O modal fecha nos dois casos. */
  const run = async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(errorKey(err));
    }
    setModal(null);
  };

  const q = query.trim().toLowerCase();
  const visible = (projects ?? []).filter((p) => !q || p.name.toLowerCase().includes(q));
  const close = () => setModal(null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-display text-[32px] font-bold tracking-[-0.02em]">{t.projects}</h1>
          <p className="m-0 mt-1 text-muted">{t.projectsSub}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <label className="flex h-11 items-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-muted">
            <SearchIcon />
            <input
              type="search"
              aria-label={t.search}
              placeholder={t.search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-[180px] border-0 bg-transparent text-fg outline-none"
            />
          </label>
          <button
            type="button"
            disabled={projects === null}
            onClick={() => setModal({ kind: "new" })}
            className={`${btnPrimary} h-11 disabled:opacity-70`}
          >
            <PlusIcon />
            {t.newProject}
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={t[error]} onRetry={projects === null ? reload : undefined} />}

      {projects === null ? (
        !error && <Loading />
      ) : visible.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-[18px]">
          {visible.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={() => setModal({ kind: "edit", project })}
              onDelete={() => setModal({ kind: "delete", project })}
            />
          ))}
        </div>
      ) : (
        <p className="m-0 rounded-2xl border-2 border-dashed border-line p-10 text-center text-muted">{t.empty}</p>
      )}

      {modal?.kind === "new" && (
        <ProjectModal
          mode="new"
          onClose={close}
          onSave={(form: ProjectInput) =>
            run(async () => {
              const created = await api.createProject(form, [t.colTodo, t.colDoing, t.colDone]);
              setProjects((list) => [...(list ?? []), created]);
            })
          }
        />
      )}

      {modal?.kind === "edit" && (
        <ProjectModal
          mode="edit"
          initial={{ name: modal.project.name, desc: modal.project.desc, color: modal.project.color }}
          onClose={close}
          onSave={(form) =>
            run(async () => {
              const updated = await api.updateProject(modal.project.id, form);
              setProjects((list) => (list ?? []).map((p) => (p.id === updated.id ? updated : p)));
            })
          }
        />
      )}

      {modal?.kind === "delete" && (
        <ConfirmDialog
          title={t.delProjectQ}
          description={t.delProjectD}
          confirmLabel={t.del}
          cancelLabel={t.cancel}
          onClose={close}
          onConfirm={() =>
            run(async () => {
              await api.deleteProject(modal.project.id);
              setProjects((list) => (list ?? []).filter((p) => p.id !== modal.project.id));
            })
          }
        />
      )}
    </div>
  );
}
