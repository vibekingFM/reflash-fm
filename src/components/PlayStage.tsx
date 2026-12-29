"use client";

import { startTransition, useState, ViewTransition, type ReactNode } from "react";
import { openSound, warmPlayer } from "@/lib/player";
import { EmulatorFrame } from "./EmulatorFrame";
import { Gallery } from "./Gallery";

export type Player = { base: string; full: string; packagePath: string; mhz?: number; toolbar?: ReactNode };

/**
 * A firmware's page: its screens on the left, what it is and what to do on the right. Play turns the picture into the
 * running synth right there; the words beside it stay. /play/... is the same page with the synth already running.
 */
export function PlayStage({
  id,
  name,
  images,
  pixel,
  logo,
  drawn,
  credit,
  player,
  running = false,
  children,
}: {
  id: string;
  name: string;
  images: string[];
  pixel: boolean;
  logo: "light" | "dark" | null;
  /** The title card of a firmware without a picture. */
  drawn: ReactNode;
  /** Where the pictures come from. */
  credit: ReactNode;
  player: Player | null;
  running?: boolean;
  /** The column beside the picture. */
  children: ReactNode;
}) {
  const [playing, setPlaying] = useState(running && player !== null);
  const toggle = () => {
    // (on a phone the buttons stand under the picture: bring the synth into view)
    if (window.scrollY > 200) window.scrollTo({ top: 0, behavior: "instant" });
    if (!playing) openSound();
    startTransition(() => setPlaying(!playing));
  };
  return (
    <div className={`mt-6 grid items-start gap-x-14 gap-y-8 max-sm:mt-4 xl:gap-x-18 ${playing ? "lg:grid-cols-[minmax(0,1fr)_330px]" : "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)]"}`}>
      <div className="min-w-0">
        {playing && player ? (
          <EmulatorFrame {...player} id={id} name={name} poster={images[0] && !logo ? images[0] : undefined} onStop={toggle} />
        ) : (
          <>
            <Gallery id={id} name={name} images={images} pixel={pixel} logo={logo} drawn={drawn} onPlay={player ? toggle : undefined} onNear={player ? () => void warmPlayer(id) : undefined} />
            <p className="mt-3 mb-0 text-[13px] text-fg-3">{credit}</p>
          </>
        )}
      </div>
      <ViewTransition update="beside" enter="rise" default="none">
        <div className="@container min-w-0">{children}</div>
      </ViewTransition>
    </div>
  );
}
