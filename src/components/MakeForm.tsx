"use client";

import { useState, useSyncExternalStore } from "react";
import { useMyDevices } from "@/lib/myDevices";
import { Choose } from "./Choose";
import { MakeCard } from "./MakeCard";

export type MakeSynth = { key: string; label: string };
/** A firmware on GitHub that can be changed. */
export type MakeBase = { id: string; name: string; repo: string };

const NEW = "new";
const none = () => () => {};

/**
 * The card on /build, where one can choose the synth and what to make. Links can fill both in:
 * /build?synth=m-vave/fm-1 or /build?from=m-vave/fm-1/sloop.
 */
export function MakeForm({ synths, bases, siteUrl }: { synths: MakeSynth[]; bases: MakeBase[]; siteUrl: string }) {
  const url = new URLSearchParams(useSyncExternalStore(none, () => location.search, () => ""));
  const { devices } = useMyDevices();
  // a synth picked in the header afterwards counts more than one picked here
  const [synthPick, setSynth] = useState<{ key: string; mine?: string }>();
  const [basePick, setBase] = useState<string>();

  const asked = bases.find((b) => b.id === url.get("from"));
  const known = (key: string | null | undefined) => synths.find((s) => s.key === key);
  const synth = known(synthPick?.mine === devices[0] ? synthPick?.key : undefined) ?? known(asked?.id.split("/").slice(0, 2).join("/")) ?? known(url.get("synth")) ?? devices.map(known).find(Boolean) ?? synths[0];
  const fits = bases.filter((b) => b.id.startsWith(`${synth.key}/`));
  const base = fits.find((b) => b.id === (basePick ?? asked?.id));

  return (
    <MakeCard
      synth={synth.label}
      repo={base?.repo}
      siteUrl={siteUrl}
      what={
        <Choose
          label="What to make"
          value={base?.id ?? NEW}
          onChange={setBase}
          groups={[{ items: [{ value: NEW, label: "a new firmware" }] }, ...(fits.length ? [{ label: "Change an existing one", items: fits.map((b) => ({ value: b.id, label: b.name })) }] : [])]}
          align="start"
          className="make-pick"
        />
      }
      forSynth={
        <Choose
          label="Your synth"
          value={synth.key}
          onChange={(key) => {
            setSynth({ key, mine: devices[0] });
            setBase(NEW);
          }}
          groups={[{ items: synths.map((s) => ({ value: s.key, label: s.label })) }]}
          align="start"
          className="make-pick"
        />
      }
    />
  );
}
