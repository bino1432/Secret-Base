"use client";

import Link from "next/link";
import { countTasks, projectInitial, type Project } from "@/lib/data";
import { useT } from "@/lib/store";
import { ChevronRightIcon, PencilIcon, TrashIcon } from "@/components/ui/Icons";
import { btnIcon } from "@/components/ui/styles";

type ProjectCardProps = {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
};

export default function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const t = useT();
  const href = `/projetos/${project.id}`;

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
      <div className="flex items-center justify-between gap-2">
        <div
          className="flex size-10 items-center justify-center rounded-[11px] font-display text-lg font-bold text-white"
          style={{ background: project.color }}
        >
          {projectInitial(project.name)}
        </div>
        <div className="flex gap-0.5">
          <button type="button" aria-label={`${t.edit}: ${project.name}`} onClick={onEdit} className={btnIcon}>
            <PencilIcon size={17} />
          </button>
          <button type="button" aria-label={`${t.del}: ${project.name}`} onClick={onDelete} className={btnIcon}>
            <TrashIcon size={17} />
          </button>
        </div>
      </div>

      <Link href={href} className="flex flex-col gap-1 text-fg no-underline">
        <span className="text-lg font-bold">{project.name}</span>
        <span className="text-sm text-muted">{project.desc}</span>
      </Link>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
        <span className="text-[13px] text-muted">
          {t.nTasks(countTasks(project))} · {t.nCols(project.columns.length)}
        </span>
        <Link
          href={href}
          className="flex h-9 items-center gap-1 rounded-lg bg-soft px-2.5 text-sm font-semibold text-accent no-underline"
        >
          {t.open}
          <ChevronRightIcon />
        </Link>
      </div>
    </article>
  );
}
