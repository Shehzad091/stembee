/**
 * The 11-character video id from anything someone might paste: a watch link,
 * a short youtu.be link, an embed or Shorts link, a link with extra
 * parameters, or the bare id. Returns null if no id can be found.
 */
export const youtubeIdFrom = (input: string): string | null => {
  const text = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;
  try {
    const url = new URL(text.startsWith("http") ? text : `https://${text}`);
    const host = url.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
      id = url.searchParams.get("v");
      const parts = url.pathname.split("/").filter(Boolean);
      if (!id && ["embed", "shorts", "live", "v"].includes(parts[0])) id = parts[1] ?? null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
};

export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
