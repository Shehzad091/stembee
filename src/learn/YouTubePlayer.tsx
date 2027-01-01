import { useEffect, useRef } from "react";

// Minimal typing for the parts of the YouTube IFrame API we use.
type YTPlayer = {
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  destroy: () => void;
};
type YTNamespace = {
  Player: new (
    element: HTMLElement,
    options: {
      host?: string;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: { onReady?: () => void; onStateChange?: (event: { data: number }) => void };
    },
  ) => YTPlayer;
  PlayerState: { PLAYING: number; ENDED: number; PAUSED: number };
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;
const loadApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT!);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  });
  return apiPromise;
};

export const COMPLETE_AT = 0.9;

type Props = {
  videoId: string;
  startAt?: number;
  /** Called every few seconds while playing, and on pause. */
  onProgress: (seconds: number, duration: number) => void;
  /** Called once, when 90% has been watched or the video ends. */
  onComplete: (seconds: number) => void;
};

/**
 * A YouTube video in the privacy-enhanced player (youtube-nocookie.com), with
 * related videos limited to the same channel. Reports progress so the lesson
 * can resume and be marked as finished.
 */
const YouTubePlayer = ({ videoId, startAt = 0, onProgress, onComplete }: Props) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onProgress, onComplete });
  handlers.current = { onProgress, onComplete };

  useEffect(() => {
    let player: YTPlayer | null = null;
    let timer: number | undefined;
    let completed = false;
    let cancelled = false;

    const report = () => {
      if (!player) return;
      const seconds = player.getCurrentTime() || 0;
      const duration = player.getDuration() || 0;
      handlers.current.onProgress(seconds, duration);
      if (!completed && duration > 0 && seconds / duration >= COMPLETE_AT) {
        completed = true;
        handlers.current.onComplete(seconds);
      }
    };

    loadApi().then((YT) => {
      if (cancelled || !mountRef.current) return;
      const target = document.createElement("div");
      mountRef.current.replaceChildren(target);
      player = new YT.Player(target, {
        host: "https://www.youtube-nocookie.com",
        videoId,
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1, start: Math.floor(startAt) },
        events: {
          onStateChange: (event) => {
            if (event.data === YT.PlayerState.PLAYING) {
              window.clearInterval(timer);
              timer = window.setInterval(report, 10_000);
            } else {
              window.clearInterval(timer);
              report();
              if (event.data === YT.PlayerState.ENDED && !completed) {
                completed = true;
                handlers.current.onComplete(player?.getDuration() ?? 0);
              }
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      try {
        report();
        player?.destroy();
      } catch {
        // The player may already be gone.
      }
    };
    // Only rebuild the player for a different video.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  return (
    <div className="aspect-video w-full overflow-hidden rounded-3xl bg-slate-900 shadow-lg [&_iframe]:h-full [&_iframe]:w-full" ref={mountRef}>
      <div className="flex h-full items-center justify-center text-white/70">Loading video…</div>
    </div>
  );
};

export default YouTubePlayer;
