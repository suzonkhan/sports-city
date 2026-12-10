"use client";

import { ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { BlurText } from "@/components/motion/blur-text";

const FIELD_W = 1000;
const FIELD_H = 640;

/** Where each photo sits on the map, in map units. */
const spots = [
  { x: 90, y: 70, w: 230, h: 150 },
  { x: 430, y: 40, w: 170, h: 220 },
  { x: 700, y: 110, w: 240, h: 150 },
  { x: 60, y: 300, w: 160, h: 210 },
  { x: 300, y: 340, w: 260, h: 170 },
  { x: 640, y: 330, w: 190, h: 250 },
  { x: 880, y: 360, w: 100, h: 130 },
  { x: 120, y: 550, w: 150, h: 80 },
  { x: 400, y: 545, w: 150, h: 90 },
];

const cuts = [
  "polygon(0 0, 90% 0, 100% 10%, 100% 100%, 0 100%)",
  "polygon(0 0, 100% 0, 100% 100%, 10% 100%, 0 90%)",
  "polygon(10% 0, 100% 0, 100% 100%, 0 100%, 0 8%)",
  "polygon(0 0, 100% 0, 100% 90%, 90% 100%, 0 100%)",
];

export type GalleryItem = {
  src: string;
  alt: string;
  position?: string;
  /** A looping muted clip. `src` is then the still shown until it plays. */
  video?: string;
};

type View = { s: number; x: number; y: number };

const motionQuery = "(prefers-reduced-motion: reduce)";

/** A muted loop that plays only while on screen, and never for people who asked for less motion or data. */
function VideoTile({ item }: { item: GalleryItem }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const { connection } = navigator as { connection?: { saveData?: boolean } };
    if (window.matchMedia(motionQuery).matches || connection?.saveData) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className="absolute inset-0 size-full object-cover"
      style={{ objectPosition: item.position }}
      poster={item.src}
      preload="none"
      muted
      loop
      playsInline
      draggable={false}
      aria-hidden="true"
      tabIndex={-1}
    >
      <source src={item.video} type="video/mp4" />
    </video>
  );
}

function clampView(view: View, w: number, h: number): View {
  const fw = FIELD_W * view.s;
  const fh = FIELD_H * view.s;
  const x = fw <= w ? (w - fw) / 2 : Math.min(0, Math.max(w - fw, view.x));
  const y = fh <= h ? (h - fh) / 2 : Math.min(0, Math.max(h - fh, view.y));
  return { s: view.s, x, y };
}

/**
 * A map of the venue. Pick a photo to zoom in, then drag (or use the arrow
 * keys) to wander. Page scrolling is never captured.
 */
export function GalleryMap({
  eyebrow,
  title,
  text,
  photos,
}: {
  eyebrow: string;
  title: string;
  text: string;
  photos: GalleryItem[];
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState<number | null>(null);
  const [zoom, setZoom] = useState<View | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    px: number;
    py: number;
    vx: number;
    vy: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () =>
      setSize({ w: stage.clientWidth, h: stage.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const fit = size.w ? Math.min(size.w / FIELD_W, size.h / FIELD_H) : 1;
  const mapView = clampView({ s: fit, x: 0, y: 0 }, size.w, size.h);

  /** Zoom in on a spot, or on the middle of the map. */
  const zoomTo = useCallback(
    (index: number | null) => {
      const spot = index === null ? null : spots[index];
      const s = spot
        ? Math.min(
            fit * 5,
            Math.max(
              fit * 2,
              Math.min((size.w * 0.6) / spot.w, (size.h * 0.7) / spot.h),
            ),
          )
        : fit * 2.2;
      const cx = spot ? spot.x + spot.w / 2 : FIELD_W / 2;
      const cy = spot ? spot.y + spot.h / 2 : FIELD_H / 2;
      setActive(index);
      setZoom(
        clampView(
          { s, x: size.w / 2 - cx * s, y: size.h / 2 - cy * s },
          size.w,
          size.h,
        ),
      );
    },
    [fit, size],
  );

  const reset = () => {
    setActive(null);
    setZoom(null);
  };

  const zoomed = zoom !== null;
  const view: View = zoom ? clampView(zoom, size.w, size.h) : mapView;

  const onPointerDown = (e: React.PointerEvent) => {
    if (!zoomed) return;
    drag.current = {
      px: e.clientX,
      py: e.clientY,
      vx: view.x,
      vy: view.y,
      moved: false,
    };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      setDragging(true);
      // Capture only once it is a real drag, so plain clicks on the buttons still land.
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (d.moved) setZoom({ s: view.s, x: d.vx + dx, y: d.vy + dy });
  };
  const onPointerUp = () => {
    setDragging(false);
    // Keep `moved` until the click that follows has been swallowed.
    setTimeout(() => (drag.current = null), 0);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && zoomed) {
      reset();
      return;
    }
    if (!zoomed) return;
    const step = 80;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    setZoom({ s: view.s, x: view.x + move[0], y: view.y + move[1] });
  };

  return (
    <section
      aria-label={title}
      className="relative scroll-mt-28 bg-background py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="text-center">
          <p className="reveal-up mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            {eyebrow}
          </p>
          <BlurText
            as="h2"
            trigger="inView"
            text={title}
            className="text-4xl font-extrabold uppercase sm:text-5xl"
          />
          <p className="mx-auto mt-5 max-w-prose text-muted-foreground">
            {text}
          </p>
        </div>

        <div
          ref={stageRef}
          role="group"
          aria-label="Photo map. Use the zoom button, then drag or use the arrow keys to move."
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`relative mt-10 aspect-[5/4] w-full touch-pan-y overflow-hidden select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:aspect-[1000/640] ${
            zoomed ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""
          }`}
        >
          <div
            className={`absolute top-0 left-0 origin-top-left will-change-transform motion-reduce:transition-none ${
              dragging ? "" : "transition-transform duration-700 ease-out"
            }`}
            style={{
              width: FIELD_W,
              height: FIELD_H,
              transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`,
            }}
          >
            {spots.map((s, i) => {
              const photo = photos[i % photos.length];
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Focus on: ${photo.alt}`}
                  aria-current={active === i}
                  onClick={() => {
                    if (drag.current?.moved) return;
                    zoomTo(i);
                  }}
                  className={`absolute overflow-hidden bg-muted transition-opacity duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    zoomed && active !== i ? "opacity-60" : "opacity-100"
                  } ${zoomed ? "cursor-inherit" : "cursor-zoom-in"}`}
                  style={{
                    left: s.x,
                    top: s.y,
                    width: s.w,
                    height: s.h,
                    clipPath: cuts[i % cuts.length],
                  }}
                >
                  {photo.video ? (
                    <VideoTile item={photo} />
                  ) : (
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      sizes="30vw"
                      draggable={false}
                      style={{ objectPosition: photo.position }}
                      className="object-cover"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={zoomed}
            onClick={() => (zoomed ? reset() : zoomTo(active))}
            className="absolute top-4 left-4 inline-flex h-10 items-center gap-2 rounded-full bg-background px-4 text-sm font-semibold text-foreground shadow-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {zoomed ? (
              <ZoomOut aria-hidden="true" className="size-4" />
            ) : (
              <ZoomIn aria-hidden="true" className="size-4" />
            )}
            {zoomed ? "Zoom out" : "Zoom in"}
          </button>
        </div>

        <p aria-live="polite" className="sr-only">
          {active !== null ? photos[active % photos.length].alt : ""}
        </p>
      </div>
    </section>
  );
}
