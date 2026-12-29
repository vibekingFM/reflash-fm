"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from each project's repository */
import { ArrowsOut, CaretLeft, CaretRight, Play, X } from "@phosphor-icons/react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog";
import { useState, ViewTransition, type ReactNode } from "react";
import { picName } from "@/lib/picName";

const glass = "inline-flex items-center justify-center rounded-full bg-white/18 p-0 text-white backdrop-blur-xl transition-colors hover:bg-white/28";

/**
 * A firmware's screens on a dark tile: one large, and under it Play and the others. A press anywhere on the large one plays
 * the firmware; the corner shows it full size (where there is nothing to play, the whole picture does).
 */
export function Gallery({
  id,
  name,
  images,
  pixel,
  logo = null,
  drawn,
  onPlay,
  onNear,
}: {
  id: string;
  name: string;
  images: string[];
  pixel: boolean;
  logo?: "light" | "dark" | null;
  drawn: ReactNode;
  onPlay?: () => void;
  /** The pointer is on its way to Play. */
  onNear?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const step = (d: number) => setIndex((i) => (i + d + count) % count);
  const imgClass = `block h-full w-full object-contain ${pixel ? "[image-rendering:pixelated]" : ""} ${logo ? `p-[14%] ${logo === "light" ? "bg-[#f2f1ee]" : ""}` : ""}`;
  const picture = <img key={index} src={images[index]} alt={`${name}, screen ${index + 1} of ${count}`} referrerPolicy="no-referrer" className={`${imgClass} transition-opacity duration-150 starting:opacity-0`} />;

  return (
    <Dialog>
      <ViewTransition name={picName(id)} share="pic" default="none">
        <div className="on-stage overflow-hidden rounded-3xl bg-[#18191b] max-sm:rounded-2xl">
          <div onPointerEnter={onNear} className={`group relative w-full bg-[#0b0b0a] ${pixel ? "aspect-square" : "aspect-[4/3]"}`}>
            {count ? picture : <span className="block h-full [&_.thumb]:mb-0 [&_.thumb]:rounded-none">{drawn}</span>}
            {onPlay && (
              // (for the pointer only: the button below says the same to everyone else)
              <button type="button" tabIndex={-1} aria-hidden="true" onClick={onPlay} className="absolute inset-0 flex h-full w-full items-center justify-center rounded-none bg-transparent p-0">
                <span className="inline-flex size-20 items-center justify-center rounded-full bg-white text-[#10201e] opacity-0 transition-[opacity,scale] duration-200 ease-out pointer-fine:scale-90 pointer-fine:group-hover:scale-100 pointer-fine:group-hover:opacity-100">
                  <Play size={32} weight="fill" />
                </span>
              </button>
            )}
            {count > 0 && (
              <DialogTrigger
                aria-label={`Show ${name} screenshot ${index + 1} full size`}
                className={onPlay ? `${glass} absolute top-3.5 right-3.5 size-10 bg-black/45! opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 pointer-coarse:opacity-100 pointer-fine:group-hover:opacity-100` : "absolute inset-0 h-full w-full cursor-zoom-in rounded-none bg-transparent p-0"}
              >
                {onPlay && <ArrowsOut size={18} aria-hidden="true" />}
              </DialogTrigger>
            )}
          </div>
          {(onPlay || count > 1) && (
            <div className="flex items-center justify-between gap-4 p-4 max-sm:p-3">
              {onPlay && (
                <button type="button" onClick={onPlay} onPointerEnter={onNear} onFocus={onNear} className="btn btn-main btn-lg shrink-0" aria-label={`Play ${name} here`}>
                  <Play size={18} weight="fill" aria-hidden="true" />
                  Play it here
                </button>
              )}
              {count > 1 && (
                <div className="-my-1 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none]">
                  {images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show screen ${i + 1}`}
                      aria-current={i === index ? "true" : undefined}
                      className={`size-12 shrink-0 overflow-hidden rounded-[10px] bg-[#0b0b0a] p-0 outline-2 outline-offset-2 transition-[outline-color,opacity] duration-150 ${i === index ? "outline-white" : "opacity-65 outline-transparent hover:opacity-100"}`}
                    >
                      <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className={imgClass} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </ViewTransition>

      <DialogBackdrop className="fixed inset-0 bg-black/90 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <DialogContent
        onKeyDown={(e) => {
          if (count > 1 && e.key === "ArrowRight") step(1);
          if (count > 1 && e.key === "ArrowLeft") step(-1);
        }}
        className="fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center gap-5 border-0 bg-transparent p-6 text-white outline-none transition-[opacity,scale] duration-200 ease-out data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:scale-100!"
      >
        <DialogTitle className="sr-only">
          {name}, screen {index + 1} of {count}
        </DialogTitle>
        <img src={images[index]} alt="" referrerPolicy="no-referrer" className={`max-h-[80dvh] max-w-full rounded-2xl object-contain ${pixel ? "w-[80dvh] [image-rendering:pixelated]" : "w-auto"}`} />
        {count > 1 && (
          <div className="flex items-center gap-4 text-[15px]">
            <button type="button" onClick={() => step(-1)} aria-label="Previous screen" className={`${glass} size-11`}>
              <CaretLeft size={18} aria-hidden="true" />
            </button>
            <span className="min-w-12 text-center text-white/80 tabular-nums">
              {index + 1} / {count}
            </span>
            <button type="button" onClick={() => step(1)} aria-label="Next screen" className={`${glass} size-11`}>
              <CaretRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
        <DialogClose aria-label="Close" className={`${glass} absolute top-5 right-5 size-11`}>
          <X size={18} aria-hidden="true" />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
