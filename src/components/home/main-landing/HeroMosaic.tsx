"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const HTL_LOGO = "/brand/htl-alliance-logo.png";
const LOGO_MS = 1000;
const PLAY_MS = 16000;

const CLIP_START: Partial<Record<TileId, number>> = {
  tl: 0,
  tr: 2,
  bl: 12,
  br: 0,
  center: 0,
};

const HTL_MARK = {
  tl: { x: 125, y: 58, w: 106, h: 112, cx: 178, cy: 114, r: 80 },
  tr: { x: 670, y: 58, w: 106, h: 112, cx: 723, cy: 114, r: 80 },
  bl: { x: 92, y: 270, w: 118, h: 124, cx: 151, cy: 332, r: 88 },
  br: { x: 671, y: 275, w: 118, h: 124, cx: 730, cy: 337, r: 88 },
  center: { x: 362, y: 122, w: 159, h: 168, cx: 441, cy: 206, r: 110 },
  bc: { x: 394, y: 412, w: 68, h: 72, cx: 428, cy: 448, r: 48 },
} as const;

const PATH = {
  tl: "M 116.14 28.45 Q 123.00 14.00 139.00 14.15 L 324.00 15.85 Q 340.00 16.00 331.48 29.55 L 221.52 204.45 Q 213.00 218.00 197.00 217.65 L 44.00 214.35 Q 28.00 214.00 34.86 199.55 Z",
  tr: "M 565.07 29.82 Q 557.00 16.00 573.00 15.86 L 770.00 14.14 Q 786.00 14.00 792.86 28.45 L 873.14 197.55 Q 880.00 212.00 864.01 212.47 L 690.99 217.53 Q 675.00 218.00 666.93 204.18 Z",
  bl: "M 26.86 228.56 Q 28.00 224.00 32.70 224.19 L 204.02 231.26 Q 222.00 232.00 229.21 248.49 L 277.79 359.51 Q 285.00 376.00 269.60 385.31 L 123.40 473.69 Q 108.00 483.00 102.27 465.94 L 26.50 240.46 Q 25.00 236.00 26.14 231.44 Z",
  br: "M 665.82 226.14 Q 670.00 225.00 674.33 225.19 L 862.02 233.23 Q 880.00 234.00 873.07 250.61 L 778.93 476.39 Q 772.00 493.00 756.40 484.03 L 594.60 390.97 Q 579.00 382.00 587.30 366.03 L 657.00 231.84 Q 659.00 228.00 663.18 226.86 Z",
  bc: "M 277.59 398.84 Q 295.00 389.00 315.00 389.00 L 541.00 389.00 Q 561.00 389.00 578.39 398.88 L 726.61 483.12 Q 744.00 493.00 724.00 493.00 L 131.00 493.00 Q 111.00 493.00 128.41 483.16 Z",
  center:
    "M 351.76 33.28 Q 364.00 15.00 386.00 15.00 L 507.00 15.00 Q 529.00 15.00 540.74 33.61 L 647.26 202.39 Q 659.00 221.00 648.05 240.08 L 576.95 363.92 Q 566.00 383.00 544.00 383.00 L 322.00 383.00 Q 300.00 383.00 290.86 362.99 L 235.14 241.01 Q 226.00 221.00 238.24 202.72 Z",
} as const;

type TileId = keyof typeof PATH;

export type MosaicTile = {
  id: TileId;
  href: string;
  title: string;
  subtitle?: string;
  image: string;
  imageX: number;
  imageY: number;
  imageW: number;
  imageH: number;
  featured?: boolean;
  logo?: string;
  video?: string;
};

const CAPTION: Record<Exclude<TileId, "center">, { x: number; y: number; w: number }> = {
  tl: { x: 108, y: 188, w: 112 },
  tr: { x: 692, y: 186, w: 132 },
  bl: { x: 112, y: 408, w: 108 },
  br: { x: 688, y: 424, w: 118 },
  bc: { x: 232, y: 470, w: 140 },
};

const CLIP_BOX = `scale(${(1 / 897).toFixed(8)} ${(1 / 515).toFixed(8)})`;

function frameOf(tile: MosaicTile) {
  return tile.id === "center"
    ? { x: 220, y: 8, w: 448, h: 384 }
    : { x: tile.imageX, y: tile.imageY, w: tile.imageW, h: tile.imageH };
}

function TileArt({ tile, playing }: { tile: MosaicTile; playing: boolean }) {
  const d = PATH[tile.id];
  const mark = HTL_MARK[tile.id];

  return (
    <a
      href={tile.href}
      className={`${tile.featured ? "tile-center " : ""}ml-tile${playing ? " is-playing" : ""}`}
      aria-label={tile.title}
    >
      <path d={d} fill="transparent" />
      {tile.logo ? (
        <g clipPath={`url(#clip-${tile.id})`}>
          <rect x="0" y="0" width="897" height="515" fill="url(#ml-tme-bg)" />
          <rect x="0" y="0" width="897" height="515" fill="url(#ml-tme-glow)" />
          <image
            className="ml-tme-logo"
            href={tile.logo}
            x="292"
            y="398"
            width="270"
            height="78"
            preserveAspectRatio="xMidYMid meet"
          />
          <g className="ml-tme-snow">
            <rect x="0" y="0" width="897" height="515" fill="#ff4d8d" filter="url(#ml-tv-snow)" />
          </g>
          <rect className="ml-tme-scan" x="0" y="0" width="897" height="515" fill="url(#ml-tv-scan)" />
          <rect className="ml-tme-roll" x="100" y="430" width="680" height="8" />
          <rect className="ml-tme-slice" x="140" y="408" width="480" height="3" />
        </g>
      ) : null}
      {mark ? (
        <g className="ml-tile-mark" clipPath={`url(#clip-${tile.id})`} pointerEvents="none">
          <rect x="0" y="0" width="897" height="515" fill="url(#ml-htl-bg)" />
          <rect x="0" y="0" width="897" height="515" fill={`url(#ml-htl-glow-${tile.id})`} />
          <image
            href={HTL_LOGO}
            x={mark.x}
            y={mark.y}
            width={mark.w}
            height={mark.h}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      ) : null}
      <path d={d} className="stroke" />
    </a>
  );
}

export function HeroMosaic({
  tiles,
  centerBadge,
  centerSub,
}: {
  tiles: MosaicTile[];
  centerBadge: string;
  centerSub: string;
}) {
  const byId = Object.fromEntries(tiles.map((t) => [t.id, t])) as Record<TileId, MosaicTile>;
  const order: TileId[] = ["tl", "tr", "bl", "br", "bc", "center"];
  const rootRef = useRef<HTMLDivElement>(null);
  const videos = useRef<HTMLVideoElement[]>([]);
  const onScreen = useRef(true);
  const playingRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [burst, setBurst] = useState(false);
  const bindVideo = useCallback((el: HTMLVideoElement | null) => {
    if (!el || videos.current.includes(el)) return;
    videos.current.push(el);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timers = new Set<number>();
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          resolve();
        }, ms);
        timers.add(id);
      });
    const list = () => videos.current;
    const heroPaused = (paused: boolean) => {
      window.dispatchEvent(new CustomEvent("htl-mosaic-videos", { detail: paused }));
    };
    const showPlaying = (next: boolean) => {
      playingRef.current = next;
      setPlaying(next);
      heroPaused(next);
    };
    const waitFor = (el: HTMLVideoElement, event: keyof HTMLMediaElementEventMap, ms: number) =>
      new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          timers.delete(timer);
          el.removeEventListener(event, finish);
          resolve();
        };
        const timer = window.setTimeout(finish, ms);
        timers.add(timer);
        el.addEventListener(event, finish);
      });
    const primeOne = async (el: HTMLVideoElement) => {
      el.muted = true;
      el.defaultMuted = true;
      el.preload = "auto";
      if (el.error) {
        el.load();
        await waitFor(el, "loadedmetadata", 4000);
      }
      const start = Number(el.dataset.start ?? 0);
      const at = Number.isFinite(start) ? start : 0;
      if (el.readyState < 1) await waitFor(el, "loadedmetadata", 4000);
      if (cancelled) return;
      if (Math.abs(el.currentTime - at) > 0.12) {
        try {
          el.currentTime = at;
        } catch {
          /* metadata still loading */
        }
        await waitFor(el, "seeked", 3000);
      }
      if (el.readyState < 3) await waitFor(el, "canplay", 2500);
    };
    const primeAll = () => Promise.all(list().map((el) => primeOne(el)));
    const playAll = async () => {
      if (!onScreen.current) return;
      await Promise.all(
        list().map(async (el) => {
          el.muted = true;
          el.defaultMuted = true;
          try {
            await el.play();
          } catch {
            await waitFor(el, "canplay", 1500);
            if (!cancelled) await el.play().catch(() => {});
          }
        }),
      );
    };
    const watch = () => {
      const id = window.setInterval(() => {
        if (cancelled || !playingRef.current || !onScreen.current) return;
        list().forEach((el) => {
          if (el.ended) return;
          if (el.paused || el.readyState < 2) {
            el.muted = true;
            void el.play().catch(() => {});
          }
        });
      }, 400);
      timers.add(id);
      return () => {
        window.clearInterval(id);
        timers.delete(id);
      };
    };
    const pulse = async () => {
      if (cancelled) return;
      setBurst(true);
      await sleep(780);
      if (!cancelled) setBurst(false);
    };

    const run = async () => {
      list().forEach((el) => {
        el.muted = true;
        el.defaultMuted = true;
        el.preload = "auto";
        el.pause();
      });
      let priming = primeAll();
      while (!cancelled) {
        await Promise.all([sleep(LOGO_MS), priming]);
        if (cancelled) return;
        if (!onScreen.current) {
          await sleep(400);
          continue;
        }
        showPlaying(true);
        await playAll();
        const stopWatch = watch();
        void pulse();
        await sleep(PLAY_MS);
        stopWatch();
        if (cancelled) return;
        list().forEach((el) => el.pause());
        showPlaying(false);
        priming = primeAll();
        void pulse();
      }
    };

    void run();
    return () => {
      cancelled = true;
      playingRef.current = false;
      heroPaused(false);
      timers.forEach((id) => window.clearTimeout(id));
      list().forEach((el) => el.pause());
    };
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        onScreen.current = visible;
        if (!visible) {
          videos.current.forEach((el) => el.pause());
          return;
        }
        if (!playingRef.current) return;
        videos.current.forEach((el) => {
          el.muted = true;
          el.defaultMuted = true;
          void el.play().catch(() => {});
        });
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className={`ml-mosaic relative w-full${playing ? " is-playing" : ""}${burst ? " is-burst" : ""}`}
    >
      <svg viewBox="0 0 897 515" className="pointer-events-none block h-auto w-full" aria-hidden>
        <defs>
          {order.map((id) => (
            <clipPath id={`clip-${id}`} key={id} clipPathUnits="userSpaceOnUse">
              <path d={PATH[id]} />
            </clipPath>
          ))}
          {order.map((id) => (
            <clipPath id={`clip-box-${id}`} key={`box-${id}`} clipPathUnits="objectBoundingBox">
              <path d={PATH[id]} transform={CLIP_BOX} />
            </clipPath>
          ))}
          <linearGradient id="ml-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" stopOpacity="0.05" />
            <stop offset="55%" stopColor="#000" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#050608" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="ml-tme-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4a1630" />
            <stop offset="48%" stopColor="#2a1020" />
            <stop offset="100%" stopColor="#140910" />
          </linearGradient>
          <radialGradient id="ml-tme-glow" cx="48%" cy="84%" r="28%">
            <stop offset="0%" stopColor="#ff2d8a" stopOpacity="0.55" />
            <stop offset="48%" stopColor="#c4125a" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#c4125a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ml-grad-center" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" stopOpacity="0.15" />
            <stop offset="45%" stopColor="#000" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#08090b" stopOpacity="0.9" />
          </linearGradient>
          <filter id="ml-tv-snow" x="-2%" y="-2%" width="104%" height="104%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85 0.5" numOctaves="1" seed="4" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 0.25  0 0 0 0 0.5  0 0 0 0.7 0"
            />
          </filter>
          <pattern id="ml-tv-scan" width="897" height="3" patternUnits="userSpaceOnUse">
            <rect width="897" height="1" fill="#fff" fillOpacity="0.28" />
          </pattern>
          <linearGradient id="ml-htl-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5a6572" />
            <stop offset="46%" stopColor="#2a313b" />
            <stop offset="100%" stopColor="#10141a" />
          </linearGradient>
          {(Object.keys(HTL_MARK) as Array<keyof typeof HTL_MARK>).map((id) => (
            <radialGradient
              id={`ml-htl-glow-${id}`}
              key={id}
              cx={HTL_MARK[id].cx}
              cy={HTL_MARK[id].cy}
              r={HTL_MARK[id].r}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f2f4f7" stopOpacity="0.5" />
              <stop offset="42%" stopColor="#aeb6c2" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#aeb6c2" stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        <rect width="897" height="515" fill="transparent" />
      </svg>

      <div className="ml-video-layer">
        {order.map((id) => {
          const tile = byId[id];
          if (!tile.video) return null;
          const frame = frameOf(tile);
          return (
            <div key={id} className="ml-video-tile" style={{ clipPath: `url(#clip-box-${id})` }}>
              <div
                className="ml-video-frame"
                style={{
                  left: `${(frame.x / 897) * 100}%`,
                  top: `${(frame.y / 515) * 100}%`,
                  width: `${(frame.w / 897) * 100}%`,
                  height: `${(frame.h / 515) * 100}%`,
                }}
              >
                <video
                  ref={bindVideo}
                  src={tile.video}
                  muted
                  playsInline
                  disablePictureInPicture
                  controls={false}
                  preload="auto"
                  data-start={CLIP_START[tile.id] ?? 0}
                  aria-hidden
                  className="ml-tile-media"
                />
                <div className={tile.featured ? "ml-tile-shade is-center" : "ml-tile-shade"} />
              </div>
            </div>
          );
        })}
      </div>

      <svg viewBox="0 0 897 515" preserveAspectRatio="none" className="ml-mosaic-front" aria-hidden>
        {order.map((id) => (
          <TileArt key={id} tile={byId[id]} playing={playing} />
        ))}
        {byId.center.video ? null : (
          <g pointerEvents="none" transform="translate(447 218)">
            <circle className="ml-play-ring" r="28" fill="none" stroke="#e51a24" strokeWidth="1.4" />
            <circle r="22" fill="#e51a24" fillOpacity="0.94" />
            <path d="M -5 -8 L 9 0 L -5 8 Z" fill="#fff" />
          </g>
        )}
      </svg>

      {(Object.keys(CAPTION) as Array<keyof typeof CAPTION>).map((id) => (
        <TileCaption key={id} tile={byId[id]} x={CAPTION[id].x} y={CAPTION[id].y} w={CAPTION[id].w} />
      ))}

      <div className="ml-center-copy pointer-events-none absolute left-1/2 top-[58%] z-[3] w-[34%] -translate-x-1/2 text-center sm:w-[30%]">
        <span className="ml-center-badge inline-flex max-w-full rounded border border-[#e51a24]/60 bg-[#e51a24]/25 px-2 py-0.5 text-[clamp(6px,1.6cqi,10px)] font-bold uppercase tracking-[0.08em] text-white sm:tracking-[0.14em]">
          {centerBadge}
        </span>
        <p className="ml-label mt-1.5">{byId.center.title}</p>
        <p className="ml-sub mt-0.5">{centerSub}</p>
      </div>
    </div>
  );
}

function TileCaption({ tile, x, y, w }: { tile: MosaicTile; x: number; y: number; w: number }) {
  const side = tile.id === "tr" || tile.id === "br" ? "r" : tile.id === "bc" ? "b" : "l";
  return (
    <div
      className="ml-caption pointer-events-none absolute z-[3] flex items-center gap-[0.55cqi]"
      data-side={side}
      style={{ left: `${(x / 897) * 100}%`, top: `${(y / 515) * 100}%`, transform: "translateY(-50%)", width: `${(w / 897) * 100}%` }}
    >
      <span className="ml-chip" aria-hidden>
        <svg viewBox="0 0 16 16" className="h-[58%] w-[58%]">
          <path d="M6 4.2 L10.2 8 L6 11.8" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="min-w-0">
        <p className="ml-label">{tile.title}</p>
        {tile.subtitle ? <p className="ml-sub mt-0.5">{tile.subtitle}</p> : null}
      </span>
    </div>
  );
}
