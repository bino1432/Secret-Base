export type Card = {
  id: number;
  title: string;
  desc: string;
  tag: string;
};

export type Column = {
  id: number;
  title: string;
  cards: Card[];
};

export type Project = {
  id: number;
  name: string;
  desc: string;
  color: string;
  columns: Column[];
};

/** Campos editáveis de um projeto (modal de criar/editar). */
export type ProjectInput = Pick<Project, "name" | "desc" | "color">;

export type Profile = {
  id: number;
  name: string;
  email: string;
  role: string;
  bio: string;
};

/** Chave do localStorage onde ficam o token de login e as preferências (tema e idioma). */
export const STORAGE_KEY = "secret-base:v1";

export const SWATCHES = ["#301D9E", "#5135F3", "#0E7490", "#B45309", "#BE185D", "#15803D"];

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return (first + last).toUpperCase();
}

export function projectInitial(name: string) {
  return (name.trim().charAt(0) || "?").toUpperCase();
}

export function countTasks(project: Project) {
  return project.columns.reduce((total, column) => total + column.cards.length, 0);
}
