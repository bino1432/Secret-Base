import { useSyncExternalStore } from "react";
import { DEFAULT_PROFILE, STORAGE_KEY, seedProjects, type Profile, type Project } from "./data";
import { DICTIONARIES, type Lang } from "./i18n";

export type Theme = "light" | "dark";

export type AppState = {
  theme: Theme;
  lang: Lang;
  projects: Project[];
  profile: Profile;
};

const DEFAULT_STATE: AppState = {
  theme: "light",
  lang: "pt",
  projects: seedProjects(),
  profile: DEFAULT_PROFILE,
};

let state: AppState = DEFAULT_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<AppState>;
    state = {
      theme: saved.theme === "dark" ? "dark" : "light",
      lang: saved.lang && saved.lang in DICTIONARIES ? saved.lang : "pt",
      projects: Array.isArray(saved.projects) ? saved.projects : DEFAULT_STATE.projects,
      profile: { ...DEFAULT_PROFILE, ...saved.profile },
    };
  } catch {
    // Dados salvos inválidos: segue com o estado padrão.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  load();
  return state;
}

function getServerSnapshot() {
  return DEFAULT_STATE;
}

/** Atualiza o estado global e o salva no navegador. */
export function updateState(patch: Partial<AppState> | ((current: AppState) => Partial<AppState>)) {
  load();
  const changes = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...changes };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Armazenamento indisponível (aba anônima etc.): mantém só em memória.
  }
  listeners.forEach((listener) => listener());
}

export function useAppState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useT() {
  return DICTIONARIES[useAppState().lang];
}

const noopSubscribe = () => () => {};

/** `false` na renderização do servidor e na hidratação; `true` depois, no navegador. */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

// ---- Ações -------------------------------------------------------------

export const setTheme = (theme: Theme) => updateState({ theme });
export const toggleTheme = () => updateState((s) => ({ theme: s.theme === "light" ? "dark" : "light" }));
export const setLang = (lang: Lang) => updateState({ lang });
export const setProfile = (profile: Profile) => updateState({ profile });

export function addProject(project: Project) {
  updateState((s) => ({ projects: [...s.projects, project] }));
}

export function updateProject(id: string, fn: (project: Project) => Project) {
  updateState((s) => ({ projects: s.projects.map((p) => (p.id === id ? fn(p) : p)) }));
}

export function deleteProject(id: string) {
  updateState((s) => ({ projects: s.projects.filter((p) => p.id !== id) }));
}
