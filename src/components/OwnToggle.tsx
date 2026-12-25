"use client";

import { Check, Plus } from "@phosphor-icons/react";
import { toggleMyDevice, useMyDevices } from "@/lib/myDevices";

/** On a synth's page: says that it is the visitor's, so the whole site shows it first. */
export function OwnToggle({ deviceKey }: { deviceKey: string }) {
  const { devices, ready } = useMyDevices();
  const own = devices.includes(deviceKey);
  const Icon = own ? Check : Plus;
  return (
    <button type="button" aria-pressed={own} disabled={!ready} onClick={() => toggleMyDevice(deviceKey)} title={own ? "Remove it from your synths" : "The site then shows it first"} className="btn disabled:opacity-0">
      <Icon size={17} weight="bold" aria-hidden="true" />
      {own ? "Your synth" : "I have this synth"}
    </button>
  );
}
