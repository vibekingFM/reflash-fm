import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { ReactNode } from "react";
import { Unbroken } from "./PageHead";

/** "See all 276": the way on. */
export function More({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="more">
      {children}
      <CaretRight size={13} weight="bold" aria-hidden="true" />
    </Link>
  );
}

/** A part of a page: its heading, what one can go on to, and the content. */
export function Section({ id, title, note, href, link, className = "", children }: { id: string; title: string; note?: ReactNode; href?: string; link?: string; className?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={`mt-18 max-sm:mt-13 ${className}`}>
      <div className="mb-6 max-sm:mb-4">
        <div className="flex items-baseline justify-between gap-x-6">
          <h2 id={id} className="m-0 text-[28px] leading-[1.12] font-bold tracking-[-0.034em] max-sm:text-[23px]">
            <Unbroken text={title} />
          </h2>
          {href && link && <More href={href}>{link}</More>}
        </div>
        {note && <p className="m-0 mt-1.5 max-w-[60ch] text-[16px] leading-snug text-fg-3 max-sm:text-[15px]">{note}</p>}
      </div>
      {children}
    </section>
  );
}
