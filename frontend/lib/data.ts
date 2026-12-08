export type Card = {
  id: string;
  title: string;
  desc: string;
  tag: string;
  who: string;
};

export type Column = {
  id: string;
  title: string;
  cards: Card[];
};

export type Project = {
  id: string;
  name: string;
  desc: string;
  color: string;
  columns: Column[];
};

export type Profile = {
  name: string;
  email: string;
  role: string;
  bio: string;
};

/** Chave do localStorage onde ficam projetos, perfil e preferências. */
export const STORAGE_KEY = "secret-base:v1";

export const SWATCHES = ["#301D9E", "#5135F3", "#0E7490", "#B45309", "#BE185D", "#15803D"];

export const DEFAULT_PROFILE: Profile = {
  name: "Ana Souza",
  email: "ana.souza@email.com",
  role: "Product Designer",
  bio: "",
};

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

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

export function seedProjects(): Project[] {
  return [
    {
      id: "p1",
      name: "Lançamento do app",
      desc: "Tarefas para a versão 1.0 do aplicativo.",
      color: "#301D9E",
      columns: [
        {
          id: "c1",
          title: "A fazer",
          cards: [
            { id: "k1", title: "Definir fluxo de onboarding", desc: "", tag: "Design", who: "AS" },
            { id: "k2", title: "Revisar textos da loja de apps", desc: "", tag: "Conteúdo", who: "MR" },
            { id: "k3", title: "Configurar notificações push", desc: "", tag: "Back-end", who: "RC" },
          ],
        },
        {
          id: "c2",
          title: "Em andamento",
          cards: [
            { id: "k4", title: "Tela de login", desc: "", tag: "Front-end", who: "JL" },
            { id: "k5", title: "API de tarefas", desc: "", tag: "Back-end", who: "RC" },
          ],
        },
        {
          id: "c3",
          title: "Concluído",
          cards: [{ id: "k6", title: "Protótipo navegável", desc: "", tag: "Design", who: "AS" }],
        },
      ],
    },
    {
      id: "p2",
      name: "Site institucional",
      desc: "Novo site da empresa, com blog e página de contato.",
      color: "#0E7490",
      columns: [
        { id: "c4", title: "A fazer", cards: [{ id: "k7", title: "Escrever página Sobre", desc: "", tag: "Conteúdo", who: "MR" }] },
        { id: "c5", title: "Em andamento", cards: [{ id: "k8", title: "Layout da home", desc: "", tag: "Design", who: "AS" }] },
        { id: "c6", title: "Concluído", cards: [] },
      ],
    },
    {
      id: "p3",
      name: "Campanha de fim de ano",
      desc: "Peças e cronograma da campanha de dezembro.",
      color: "#B45309",
      columns: [
        { id: "c7", title: "A fazer", cards: [{ id: "k9", title: "Briefing com o time", desc: "", tag: "", who: "JL" }] },
        { id: "c8", title: "Em andamento", cards: [] },
        { id: "c9", title: "Concluído", cards: [] },
      ],
    },
  ];
}
