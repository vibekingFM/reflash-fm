import { BookOpen, ListMagnifyingGlass, MagicWand, Play } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

/** What someone can do here, as three or four tiles: play, browse, make, read. */
export function Ways({ device, name, playable, total }: { device: string; name: string; playable: number; total: number }) {
  const ways = [
    ...(playable ? [{ href: `/play#${device.replace("/", "-")}`, Icon: Play, title: "Play in your browser", text: `${playable} firmwares, no install` }] : []),
    { href: `/${device}`, Icon: ListMagnifyingGlass, title: `Find one for the ${name}`, text: `All ${total}, sorted and rated` },
    { href: `/build?synth=${device}`, Icon: MagicWand, title: "Make your own", text: "Tell an AI your idea" },
    { href: "/guides", Icon: BookOpen, title: "Read a guide", text: "First steps and rescue" },
  ];
  return (
    <nav aria-label="What you can do here" className="mt-5 max-sm:mt-4">
      <ul className={`m-0 grid list-none gap-3 p-0 max-lg:grid-cols-2 max-sm:gap-2.5 ${ways.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {ways.map(({ href, Icon, title, text }) => (
          <li key={href} className={ways.length === 3 ? "max-lg:last:col-span-2" : ""}>
            <Link href={href} className="tile flex h-full items-center gap-4 px-5 py-4.5 text-fg no-underline max-sm:flex-col max-sm:items-start max-sm:gap-2.5 max-sm:p-4">
              <Icon size={24} aria-hidden="true" className="shrink-0 text-accent" />
              <span className="min-w-0">
                <span className="block text-[16px] leading-tight font-semibold tracking-[-0.012em] max-sm:text-[15px]">{title}</span>
                <span className="mt-1 block text-[14px] leading-snug text-fg-3 max-sm:text-[13px]">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
