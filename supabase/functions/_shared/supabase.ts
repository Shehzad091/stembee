// A very small client for the project's own REST and Auth APIs, used with the
// project's secret key. Written with plain fetch so the functions have no
// third-party dependencies to download or keep up to date.

const env = (name: string) => Deno.env.get(name) ?? "";

/**
 * The key that lets these functions bypass row-level security.
 * STEMBEE_SECRET_KEY is a new-style secret key (sb_secret_...) set with
 * `supabase secrets set`; it keeps working after the old JWT-based keys are
 * disabled. SUPABASE_SERVICE_ROLE_KEY, which Supabase provides automatically,
 * is the fallback.
 */
const secretKey = () => env("STEMBEE_SECRET_KEY") || env("SUPABASE_SERVICE_ROLE_KEY");

// A new-style key goes in the apikey header only; an old JWT key also goes in
// Authorization.
const serviceHeaders = (extra: Record<string, string> = {}) => {
  const key = secretKey();
  return {
    apikey: key,
    ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
    "Content-Type": "application/json",
    ...extra,
  };
};

const call = async (path: string, init: RequestInit) => {
  const response = await fetch(`${env("SUPABASE_URL")}${path}`, init);
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(data?.message ?? data?.msg ?? data?.error_description ?? `Request failed (${response.status})`);
  }
  return data;
};

/** Filters are PostgREST filters, e.g. { id: "eq.123", notified_at: "is.null" }. */
const query = (filters: Record<string, string>, select?: string) => {
  const params = new URLSearchParams(filters);
  if (select) params.set("select", select);
  return params.toString();
};

// deno-lint-ignore no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export const db = {
  select: (table: string, filters: Record<string, string>, select = "*"): Promise<Row[]> =>
    call(`/rest/v1/${table}?${query(filters, select)}`, { method: "GET", headers: serviceHeaders() }),

  selectOne: async (table: string, filters: Record<string, string>, select = "*"): Promise<Row | null> =>
    (await db.select(table, filters, select))[0] ?? null,

  /** Returns the rows that were changed. */
  update: (table: string, filters: Record<string, string>, values: Row): Promise<Row[]> =>
    call(`/rest/v1/${table}?${query(filters)}`, {
      method: "PATCH",
      headers: serviceHeaders({ Prefer: "return=representation" }),
      body: JSON.stringify(values),
    }),

  insert: (table: string, values: Row): Promise<Row[]> =>
    call(`/rest/v1/${table}`, {
      method: "POST",
      headers: serviceHeaders({ Prefer: "return=representation" }),
      body: JSON.stringify(values),
    }),

  remove: (table: string, filters: Record<string, string>): Promise<null> =>
    call(`/rest/v1/${table}?${query(filters)}`, { method: "DELETE", headers: serviceHeaders() }),
};

export const auth = {
  /** The user a browser token belongs to, or null if the token is not valid. */
  userFromToken: async (token: string): Promise<{ id: string; email?: string } | null> => {
    if (!token) return null;
    try {
      return await call("/auth/v1/user", {
        method: "GET",
        headers: { apikey: secretKey(), Authorization: `Bearer ${token}` },
      });
    } catch {
      return null;
    }
  },

  invite: (email: string, data: Row, redirectTo?: string): Promise<{ id: string }> =>
    call(`/auth/v1/invite${redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : ""}`, {
      method: "POST",
      headers: serviceHeaders(),
      body: JSON.stringify({ email, data }),
    }),
};
