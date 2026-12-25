import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/** "FM-1" and "M-VAVE" stay on one line. */
export function Unbroken({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      {word.includes("-") ? <span className="whitespace-nowrap">{word}</span> : word}
    </Fragment>
  ));
}

/** The way to a page, from the maker or section down to the page itself. */
export function Crumbs({ way, here }: { way?: [string, string][]; here: string }) {
  return (
    <p className="crumbs">
      {(way?.length ? way : ([["/", "Home"]] as [string, string][])).map(([href, label]) => (
        <span key={href}>
          <Link href={href}>{label}</Link>
          <span aria-hidden="true" className="mx-2 opacity-60">
            ›
          </span>
        </span>
      ))}
      <span aria-current="page">{here}</span>
    </p>
  );
}

/** The head of a page: where it is, what it is, and what the visitor can do there. */
export function PageHead({
  crumbs,
  title,
  here = title,
  text,
  art,
  children,
}: {
  /** The way here, without the page itself. */
  crumbs?: [string, string][];
  title: string;
  /** The page's name in the way here, where the title is longer. */
  here?: string;
  text?: ReactNode;
  /** A drawing on the right, on a wide screen. */
  art?: ReactNode;
  /** What one can do here: buttons under the words. */
  children?: ReactNode;
}) {
  return (
    <header>
      <Crumbs way={crumbs} here={here} />
      <div className="mt-7 flex items-center justify-between gap-x-12 max-md:mt-5">
        <div className="min-w-0">
          <h1 className="m-0 text-[clamp(32px,4.4vw,52px)] leading-[1.05] font-bold tracking-[-0.04em] text-balance">
            <Unbroken text={title} />
          </h1>
          {text && <p className="mt-3.5 mb-0 max-w-[60ch] text-[19px] leading-[1.45] text-pretty text-fg-2 max-sm:text-[17px]">{text}</p>}
          {children}
        </div>
        {art}
      </div>
    </header>
  );
}
