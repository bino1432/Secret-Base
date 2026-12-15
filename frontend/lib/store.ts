import { useSyncExternalStore } from "react";
import { STORAGE_KEY, type Profile } from "./data";
import { DICTIONARIES, type Lang } from "./i18n";

export type Theme = "light" | "dark";

export type AppState = {
  theme: Theme;
  lang: Lang;
  /** Token JWT devolvido pelo back-end no login/cadastro (null = deslogado). */
  token: string | null;
  /** Usuário logado, carregado de /User/me. Não é salvo no navegador. */
  profile: Profile | null;
};

const DEFAULT_STATE: AppState = { theme: "light", lang: "pt", token: null, profile: null };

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
      ...DEFAULT_STATE,
      theme: saved.theme === "dark" ? "dark" : "light",
      lang: saved.lang && saved.lang in DICTIONARIES ? saved.lang : "pt",
      token: typeof saved.token === "string" ? saved.token : null,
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

/** Atualiza o estado global e salva tema, idioma e token no navegador. */
export function updateState(patch: Partial<AppState> | ((current: AppState) => Partial<AppState>)) {
  load();
  const changes = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...changes };
  try {
    const { theme, lang, token } = state;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, lang, token }));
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

/** Token atual, para quem está fora do React (a camada de API). */
export function getToken() {
  load();
  return state.token;
}

// ---- Ações -------------------------------------------------------------

export const setTheme = (theme: Theme) => updateState({ theme });
export const toggleTheme = () => updateState((s) => ({ theme: s.theme === "light" ? "dark" : "light" }));
export const setLang = (lang: Lang) => updateState({ lang });
export const setProfile = (profile: Profile) => updateState({ profile });
export const setSession = (token: string, profile: Profile) => updateState({ token, profile });
export const logout = () => updateState({ token: null, profile: null });
