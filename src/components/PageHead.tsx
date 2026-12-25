import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/** The head of a page on the stage: where it is, what it is, and what the visitor can do there. */
export function PageHead({
  crumbs,
  title,
  here = title,
  text,
  art,
  aside,
  children,
}: {
  /** The way here, without the site and the page itself. */
  crumbs?: [string, string][];
  title: string;
  /** The page's name in the way here, where the title is longer. */
  here?: string;
  text?: ReactNode;
  art?: ReactNode;
  /** Beside the title, e.g. "Add to My synths". */
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="stage on-stage pb-8 max-sm:pb-6">
      <p className="crumbs">
        <Link href="/">Home</Link>
        {crumbs?.map(([href, label]) => (
          <span key={href}>
            {" "}
            / <Link href={href}>{label}</Link>
          </span>
        ))}{" "}
        / {here}
      </p>
      <div className="mt-5 flex items-center gap-7 max-sm:mt-4 max-sm:gap-4">
        {art}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <h1 className="m-0 text-[36px] leading-[1.08] font-extrabold tracking-[-0.035em] text-balance max-sm:text-[26px]">
              {/* "FM-1" stays on one line */}
              {title.split(" ").map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  {word.includes("-") ? <span className="whitespace-nowrap">{word}</span> : word}
                </Fragment>
              ))}
            </h1>
            {aside}
          </div>
          {text && <p className="mt-2 mb-0 max-w-[68ch] text-[17px] leading-normal text-pretty text-fg-2 max-sm:text-[15px]">{text}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
