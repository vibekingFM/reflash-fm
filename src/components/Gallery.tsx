"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from each project's repository */
import { ArrowsOut, CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog";
import { useState } from "react";

export function Gallery({ name, images, pixel, logo = null }: { name: string; images: string[]; pixel: boolean; logo?: "light" | "dark" | null }) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const step = (d: number) => setIndex((i) => (i + d + count) % count);
  const imgClass = `h-full w-full object-contain ${pixel ? "[image-rendering:pixelated]" : ""} ${logo ? `p-[14%] ${logo === "light" ? "bg-[#f2f1ee]" : ""}` : ""}`;

  return (
    <div className="flex flex-col gap-3">
      <Dialog>
        <DialogTrigger
          aria-label={`Show ${name} screenshot ${index + 1} full size`}
          className={`group relative block ${pixel ? "aspect-square" : "aspect-[4/3]"} w-full cursor-zoom-in overflow-hidden rounded-[10px]! border border-line bg-[#0b0b0a] p-0 hover:border-line`}
        >
          <img src={images[index]} alt={`${name}, screen ${index + 1} of ${count}`} referrerPolicy="no-referrer" className={imgClass} />
          <span className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <ArrowsOut size={18} aria-hidden="true" />
          </span>
        </DialogTrigger>
        <DialogBackdrop className="fixed inset-0 bg-black/85 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogContent
          onKeyDown={(e) => {
            if (count > 1 && e.key === "ArrowRight") step(1);
            if (count > 1 && e.key === "ArrowLeft") step(-1);
          }}
          className="fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center gap-4 border-0 bg-transparent p-6 text-white outline-none"
        >
          <DialogTitle className="sr-only">
            {name}, screen {index + 1} of {count}
          </DialogTitle>
          <img src={images[index]} alt="" referrerPolicy="no-referrer" className={`max-h-[82dvh] w-auto max-w-full object-contain ${pixel ? "[image-rendering:pixelated]" : ""}`} />
          {count > 1 && (
            <div className="flex items-center gap-4 text-sm">
              <button type="button" onClick={() => step(-1)} aria-label="Previous screen" className="flex size-10 items-center justify-center rounded-full border-white/20 bg-white/10 p-0 text-white hover:bg-white/20">
                <CaretLeft size={18} aria-hidden="true" />
              </button>
              <span className="tabular-nums text-white/70">
                {index + 1} / {count}
              </span>
              <button type="button" onClick={() => step(1)} aria-label="Next screen" className="flex size-10 items-center justify-center rounded-full border-white/20 bg-white/10 p-0 text-white hover:bg-white/20">
                <CaretRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
          <DialogClose aria-label="Close" className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full border-white/20 bg-white/10 p-0 text-white hover:bg-white/20">
            <X size={18} aria-hidden="true" />
          </DialogClose>
        </DialogContent>
      </Dialog>

      {count > 1 && (
        <div className="relative flex gap-2 overflow-x-auto [scrollbar-width:none] sm:grid sm:grid-cols-6 sm:gap-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show screen ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`aspect-square size-16 shrink-0 overflow-hidden rounded-xl border-2 sm:size-auto bg-[#0b0b0a] p-0 transition-colors ${i === index ? "border-accent" : "border-transparent hover:border-line-strong"}`}
            >
              <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className={imgClass} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
