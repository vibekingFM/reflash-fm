import { BookOpen, ListMagnifyingGlass, MagicWand, Play } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

/** What someone can do here, as three or four cards on the edge of the stage: play, browse, make, read. */
export function Ways({ device, name, playable, total }: { device: string; name: string; playable: number; total: number }) {
  const ways = [
    ...(playable ? [{ href: `/play#${device.replace("/", "-")}`, Icon: Play, title: "Play in your browser", text: `${playable} firmwares, nothing to install` }] : []),
    { href: `/${device}`, Icon: ListMagnifyingGlass, title: `Find one for your ${name}`, text: `All ${total}, sorted and rated` },
    { href: `/build?synth=${device}`, Icon: MagicWand, title: "Make your own", text: "Tell an AI your idea, it builds it" },
    { href: "/guides", Icon: BookOpen, title: "Read a guide", text: "First steps, backup and rescue" },
  ];
  return (
    <nav aria-label="What you can do here" className="relative z-10 -mt-9 max-sm:-mt-6">
      <ul className={`m-0 grid list-none gap-3 p-0 max-lg:grid-cols-2 max-sm:gap-2.5 ${ways.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        {ways.map(({ href, Icon, title, text }) => (
          <li key={href}>
            <Link href={href} className="group flex h-full items-center gap-3.5 rounded-xl bg-raised px-4.5 py-4 text-fg no-underline shadow-card transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transform-none max-sm:flex-col max-sm:items-start max-sm:gap-2 max-sm:px-3.5 max-sm:py-3.5">
              <Icon size={28} weight="duotone" aria-hidden="true" className="shrink-0 text-accent" />
              <span className="min-w-0">
                <span className="block text-[16px] leading-tight font-bold tracking-[-0.01em] group-hover:text-accent-ink max-sm:text-[15px]">{title}</span>
                <span className="mt-1 block text-[14px] leading-snug text-fg-3 max-sm:text-[13px]">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
