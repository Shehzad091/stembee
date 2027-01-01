// Where the sign-in session is kept in the browser.
//
// On thestembee.com and its subdomains (learn.thestembee.com), the session is
// stored in cookies for the whole domain, so signing in on one site signs you
// in on the other. Everywhere else (local development, previews) it stays in
// localStorage, as Supabase does by default.
//
// A session is a few kilobytes, more than one cookie can hold, so it is split
// across numbered cookies: "<key>.0", "<key>.1", ...

type Storage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

const CHUNK_SIZE = 3000;
const MAX_AGE_SECONDS = 60 * 60 * 24 * 60; // 60 days; the session refreshes itself while in use

const readCookies = (): Map<string, string> => {
  const cookies = new Map<string, string>();
  for (const part of document.cookie ? document.cookie.split("; ") : []) {
    const eq = part.indexOf("=");
    if (eq > 0) cookies.set(part.slice(0, eq), part.slice(eq + 1));
  }
  return cookies;
};

export const createCookieStorage = (domain: string | null, secure: boolean): Storage => {
  const attributes = (maxAge: number) =>
    [`Path=/`, `Max-Age=${maxAge}`, `SameSite=Lax`, domain ? `Domain=${domain}` : "", secure ? "Secure" : ""]
      .filter(Boolean)
      .join("; ");

  const chunkNames = (key: string) => {
    const names: string[] = [];
    const cookies = readCookies();
    for (let i = 0; cookies.has(`${key}.${i}`); i++) names.push(`${key}.${i}`);
    return names;
  };

  const write = (name: string, value: string, maxAge: number) => {
    document.cookie = `${name}=${value}; ${attributes(maxAge)}`;
  };

  const storage: Storage = {
    getItem(key) {
      const cookies = readCookies();
      const names = chunkNames(key);
      if (names.length > 0) {
        try {
          return decodeURIComponent(names.map((name) => cookies.get(name) ?? "").join(""));
        } catch {
          return null;
        }
      }
      // A session saved before cookies were used: move it across once.
      try {
        const legacy = window.localStorage.getItem(key);
        if (legacy) {
          storage.setItem(key, legacy);
          window.localStorage.removeItem(key);
          return legacy;
        }
      } catch {
        // localStorage unavailable (private mode): nothing to migrate.
      }
      return null;
    },

    setItem(key, value) {
      const encoded = encodeURIComponent(value);
      const chunks = encoded.match(new RegExp(`.{1,${CHUNK_SIZE}}`, "g")) ?? [""];
      const previous = chunkNames(key).length;
      chunks.forEach((chunk, i) => write(`${key}.${i}`, chunk, MAX_AGE_SECONDS));
      for (let i = chunks.length; i < previous; i++) write(`${key}.${i}`, "", 0);
    },

    removeItem(key) {
      for (const name of chunkNames(key)) write(name, "", 0);
      try {
        window.localStorage.removeItem(key);
      } catch {
        // ignore
      }
    },
  };

  return storage;
};

/** The parent domain to share the session across, or null to keep it local. */
export const sharedCookieDomain = (hostname: string): string | null =>
  hostname === "thestembee.com" || hostname.endsWith(".thestembee.com") ? ".thestembee.com" : null;

export const authStorage: Storage | undefined = (() => {
  if (typeof window === "undefined") return undefined;
  const domain = sharedCookieDomain(window.location.hostname);
  // Outside thestembee.com, use Supabase's default (localStorage).
  return domain ? createCookieStorage(domain, window.location.protocol === "https:") : undefined;
})();
