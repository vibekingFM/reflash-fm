import { ArrowSquareOut, DownloadSimple } from "@phosphor-icons/react/dist/ssr";

/** A link that leaves for the maker's own installer. */
export function MakerInstallLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="btn btn-main btn-lg">
      <DownloadSimple size={19} weight="bold" aria-hidden="true" />
      {children}
      <ArrowSquareOut size={16} aria-hidden="true" />
    </a>
  );
}
