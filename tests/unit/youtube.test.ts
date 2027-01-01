import { describe, expect, it } from "vitest";
import { youtubeIdFrom } from "@/lib/youtube";

describe("youtubeIdFrom", () => {
  it("reads every common link format", () => {
    const id = "dQw4w9WgXcQ";
    for (const link of [
      id,
      `https://www.youtube.com/watch?v=${id}`,
      `https://youtube.com/watch?v=${id}&t=42s&list=PL123`,
      `https://m.youtube.com/watch?v=${id}`,
      `https://youtu.be/${id}`,
      `https://youtu.be/${id}?si=abc123`,
      `https://www.youtube.com/embed/${id}`,
      `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
      `https://www.youtube.com/shorts/${id}`,
      `youtube.com/watch?v=${id}`,
      `  https://youtu.be/${id}  `,
    ]) {
      expect(youtubeIdFrom(link), link).toBe(id);
    }
  });

  it("rejects anything that is not a YouTube video", () => {
    for (const bad of ["", "hello", "https://vimeo.com/12345", "https://www.youtube.com/@stembee", "https://example.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/short"]) {
      expect(youtubeIdFrom(bad), bad).toBeNull();
    }
  });
});
