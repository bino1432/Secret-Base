import type { Card, Column, Profile, Project, ProjectInput } from "./data";
import type { Dictionary } from "./i18n";
import { getToken, logout } from "./store";

/** Endereço do back-end Spring. Troque com NEXT_PUBLIC_API_URL no arquivo .env.local. */
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "");

/** Erro de uma chamada à API. `status` 0 = não conseguiu falar com o servidor. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const isStatus = (error: unknown, status: number) => error instanceof ApiError && error.status === status;

/** Mensagem traduzida para mostrar ao usuário quando uma ação falha. */
export function errorKey(error: unknown): "errNetwork" | "errSave" | "errTooMany" {
  if (isStatus(error, 0)) return "errNetwork";
  if (isStatus(error, 429)) return "errTooMany";
  return "errSave";
}

export type ErrorKey = keyof Pick<
  Dictionary,
  "errNetwork" | "errSave" | "errLoad" | "errLogin" | "errEmailTaken" | "errTooMany" | "errPwCurrent"
>;

async function request<T>(method: string, path: string, body?: unknown, { auth = true } = {}): Promise<T> {
  const token = auth ? getToken() : null;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, `Sem conexão com ${API_URL}`);
  }

  // Token vencido ou inválido: desloga (a área logada manda de volta para /entrar).
  if (response.status === 401 && token) logout();
  if (!response.ok) throw new ApiError(response.status, `${method} ${path} → ${response.status}`);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

// ---- Formato das respostas do back-end -----------------------------------

type ApiUser = { id: number; name: string; email: string; role: string; bio: string };
type ApiAuth = { token: string; user: ApiUser };
type ApiCard = { id: number; title: string; description: string; tag: string; checkbox: boolean; position: number; columnId: number };
type ApiColumn = { id: number; title: string; position: number; cards: ApiCard[] };
type ApiBoard = { id: number; title: string; description: string; color: string; createdAt: string; columns: ApiColumn[] };

const toProfile = (u: ApiUser): Profile => ({ id: u.id, name: u.name, email: u.email, role: u.role, bio: u.bio });
const toCard = (c: ApiCard): Card => ({ id: c.id, title: c.title, desc: c.description, tag: c.tag });
const toColumn = (c: ApiColumn): Column => ({ id: c.id, title: c.title, cards: c.cards.map(toCard) });
const toProject = (b: ApiBoard): Project => ({
  id: b.id,
  name: b.title,
  desc: b.description,
  color: b.color,
  columns: b.columns.map(toColumn),
});
const boardBody = (p: ProjectInput) => ({ title: p.name, description: p.desc, color: p.color });
const toSession = (a: ApiAuth) => ({ token: a.token, profile: toProfile(a.user) });

// ---- Endpoints -------------------------------------------------------------

export const api = {
  login: (email: string, password: string) =>
    request<ApiAuth>("POST", "/auth/login", { email, password }, { auth: false }).then(toSession),
  register: (name: string, email: string, password: string) =>
    request<ApiAuth>("POST", "/auth/register", { name, email, password }, { auth: false }).then(toSession),

  me: () => request<ApiUser>("GET", "/User/me").then(toProfile),
  updateMe: (p: Omit<Profile, "id">) => request<ApiUser>("PUT", "/User/me", p).then(toProfile),
  /** Troca a senha; os outros tokens deixam de valer e a resposta traz um token novo. */
  changePassword: (currentPassword: string, newPassword: string) =>
    request<ApiAuth>("PUT", "/User/me/password", { currentPassword, newPassword }).then(toSession),
  deleteAccount: (password: string) => request<void>("DELETE", "/User/me", { password }),

  listProjects: () => request<ApiBoard[]>("GET", "/Board").then((list) => list.map(toProject)),
  getProject: (id: number) => request<ApiBoard>("GET", `/Board/${id}`).then(toProject),
  createProject: (p: ProjectInput, columns: string[]) =>
    request<ApiBoard>("POST", "/Board", { ...boardBody(p), columns }).then(toProject),
  updateProject: (id: number, p: ProjectInput) => request<ApiBoard>("PUT", `/Board/${id}`, boardBody(p)).then(toProject),
  deleteProject: (id: number) => request<void>("DELETE", `/Board/${id}`),

  createColumn: (boardId: number, title: string) =>
    request<ApiColumn>("POST", "/BoardColumn", { boardId, title }).then(toColumn),
  renameColumn: (id: number, title: string) => request<ApiColumn>("PUT", `/BoardColumn/${id}`, { title }).then(toColumn),
  moveColumn: (id: number, position: number) =>
    request<ApiColumn>("PUT", `/BoardColumn/${id}/move`, { position }).then(toColumn),
  deleteColumn: (id: number) => request<void>("DELETE", `/BoardColumn/${id}`),

  createCard: (columnId: number, title: string) => request<ApiCard>("POST", "/Card", { columnId, title }).then(toCard),
  updateCard: (id: number, c: Pick<Card, "title" | "desc" | "tag">) =>
    request<ApiCard>("PUT", `/Card/${id}`, { title: c.title, description: c.desc, tag: c.tag }).then(toCard),
  moveCard: (id: number, columnId: number, position: number) =>
    request<ApiCard>("PUT", `/Card/${id}/move`, { columnId, position }).then(toCard),
  deleteCard: (id: number) => request<void>("DELETE", `/Card/${id}`),
};
