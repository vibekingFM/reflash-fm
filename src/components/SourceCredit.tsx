import { sources } from "@/lib/catalog";

/** The open lists the catalog is built from, each with its licence. */
export function SourceCredit() {
  return (
    <>
      {sources.map((s, i) => (
        <span key={s.url}>
          {i > 0 && ", "}
          <a href={s.url} rel="noopener">
            {s.name}
          </a>{" "}
          ({s.license})
        </span>
      ))}
    </>
  );
}
