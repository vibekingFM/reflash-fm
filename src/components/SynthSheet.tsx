"use client";

import { Check, X } from "@phosphor-icons/react";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog";
import { Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerTitle } from "@ui-sdk/react/drawer";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { DeviceOption } from "@/lib/deviceOptions";
import { setMyDevices, toggleMyDevice, useMyDevices } from "@/lib/myDevices";
import { OPEN_SYNTHS } from "@/lib/synthSheet";
import { SYNTH_ROW, SynthGroups, SynthRow } from "./SynthGroups";

const PHONE = "(max-width: 767px)";
const onPhone = (changed: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/**
 * "Which synth do you have?", the one place where a synth is picked: all of them in one list, one press and done (owner,
 * 2026-12-25: going through the makers one by one was not intuitive). A sheet from below on a phone, a window elsewhere.
 * The start page, the player and "Make your own" then show the picked one; from other pages one lands on its firmwares.
 */
export function SynthSheet({ devices }: { devices: DeviceOption[] }) {
  const { devices: mine } = useMyDevices();
  const phone = useSyncExternalStore(onPhone, () => matchMedia(PHONE).matches, () => false);
  const [open, setOpen] = useState(false);
  const [many, setMany] = useState(false);
  const router = useRouter();
  const path = usePathname();
  const several = many || mine.length > 1;

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_SYNTHS, show);
    return () => window.removeEventListener(OPEN_SYNTHS, show);
  }, []);
  const change = (on: boolean) => {
    setOpen(on);
    if (!on) setMany(false);
  };

  const pick = (d: DeviceOption) => {
    if (several) return toggleMyDevice(d.key);
    change(false);
    // a link to /build can name a synth; the one picked now counts more
    if (path === "/build") history.replaceState(null, "", path);
    setMyDevices([d.key]);
    if (path === "/play" && d.plays) location.replace(`#${d.key.replace("/", "-")}`);
    else if (path !== "/" && path !== "/build") router.push(`/${d.key}`);
  };

  const list = (
    <SynthGroups
      devices={devices}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-2 md:columns-3 md:gap-x-6 md:px-6"
      heading="bg-bg px-2.5 py-2.5 max-md:sticky max-md:top-0 max-md:z-10"
      row={(d) => {
        const on = mine.includes(d.key);
        return (
          <button type="button" aria-pressed={on} aria-label={`${d.label}, ${d.firmwareCount} firmwares`} onClick={() => pick(d)} className={`${SYNTH_ROW} ${on ? "bg-accent-bg" : "bg-transparent hover:bg-fill"}`}>
            <SynthRow
              d={d}
              end={
                on ? (
                  <Check size={18} weight="bold" aria-hidden="true" className="shrink-0 text-accent-ink" />
                ) : several ? (
                  <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-[1.5px] border-line-strong" />
                ) : null
              }
            />
          </button>
        );
      }}
    />
  );
  const head = "m-0 text-[24px] leading-tight font-bold tracking-[-0.03em] max-md:text-[21px]";
  const title = several ? "Which synths do you have?" : "Which synth do you have?";
  const close = "btn btn-icon btn-sm shrink-0";
  const foot = (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-5 py-3.5 pb-[max(14px,env(safe-area-inset-bottom))] md:px-8">
      {several ? (
        <button type="button" onClick={() => change(false)} className="btn btn-main max-md:order-2 max-md:w-full">
          Done
        </button>
      ) : (
        <button type="button" onClick={() => setMany(true)} className="bg-transparent p-0 py-1.5 text-[15px] font-semibold text-accent-ink">
          I have more than one
        </button>
      )}
      <Link href="/devices#more" onClick={() => change(false)} className="py-1.5 text-[15px] text-fg-3">
        Not in the list?
      </Link>
    </div>
  );

  return phone ? (
    <Drawer open={open} onOpenChange={change}>
      <DrawerBackdrop className="fixed inset-0 z-[90] bg-black/45" />
      <DrawerContent initialFocus="content" className="flex h-[86dvh] bg-bg w-full flex-col rounded-t-3xl outline-none">
        <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-fill-2" />
        <div className="flex shrink-0 items-center justify-between gap-4 px-5 pt-3 pb-2">
          <DrawerTitle className={head}>{title}</DrawerTitle>
          <DrawerClose aria-label="Close" className={close}>
            <X size={17} weight="bold" aria-hidden="true" />
          </DrawerClose>
        </div>
        {list}
        {foot}
      </DrawerContent>
    </Drawer>
  ) : (
    <Dialog open={open} onOpenChange={change}>
      <DialogBackdrop className="fixed inset-0 z-[90] bg-black/45 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <DialogContent
        initialFocus="content"
        className="bg-bg fixed inset-0 z-[91] m-auto flex h-fit max-h-[calc(100dvh-48px)] w-[min(980px,calc(100%-48px))] flex-col rounded-3xl shadow-float outline-none transition-[opacity,scale] duration-200 ease-out data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-97 data-starting-style:opacity-0"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 px-8 pt-6 pb-4">
          <DialogTitle className={head}>{title}</DialogTitle>
          <DialogClose aria-label="Close" className={close}>
            <X size={17} weight="bold" aria-hidden="true" />
          </DialogClose>
        </div>
        {list}
        {foot}
      </DialogContent>
    </Dialog>
  );
}
