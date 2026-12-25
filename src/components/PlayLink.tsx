"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { openSound, warmPlayer } from "@/lib/player";

/** A link to a firmware's player (/play/...): one press, and the synth runs with sound. */
export function PlayLink({ href, carry, ...rest }: Omit<ComponentProps<typeof Link>, "href" | "onClick" | "prefetch"> & { href: string; /** see useCarry */ carry?: () => void }) {
  const router = useRouter();
  const near = () => {
    router.prefetch(href);
    void warmPlayer(href.replace(/^\/play\//, ""));
  };
  return (
    <Link
      {...rest}
      href={href}
      prefetch={false}
      onPointerEnter={near}
      onFocus={near}
      onClick={() => {
        openSound();
        carry?.();
      }}
    />
  );
}
