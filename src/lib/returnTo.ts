// Where to send someone after signing in. Only STEMbee's own sites are allowed,
// so a link like /login?next=https://evil.example cannot bounce people away.

const ALLOWED_HOST = /^(?:[a-z0-9-]+\.)*thestembee\.com$/i;

export const safeReturnUrl = (next: string | null, currentOrigin: string): string | null => {
  if (!next) return null;
  try {
    const url = new URL(next, currentOrigin);
    if (url.protocol !== "https:" && url.origin !== currentOrigin) return null;
    if (url.origin === currentOrigin || ALLOWED_HOST.test(url.hostname)) return url.toString();
  } catch {
    return null;
  }
  return null;
};

/** Go to the return URL if there is a safe one; otherwise run the fallback (usually a route change). */
export const goToReturnUrl = (next: string | null, fallback: () => void) => {
  const target = safeReturnUrl(next, window.location.origin);
  if (target && new URL(target).origin !== window.location.origin) {
    window.location.assign(target);
  } else if (target) {
    const url = new URL(target);
    window.history.pushState(null, "", url.pathname + url.search + url.hash);
    window.dispatchEvent(new PopStateEvent("popstate"));
  } else {
    fallback();
  }
};
