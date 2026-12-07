import type { Metadata } from "next";
import Link from "next/link";
import { OWNER } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Imprint",
  description: "Legal notice (Impressum) for synthcoders.com.",
  alternates: { canonical: "/imprint" },
};

export default function ImprintPage() {
  return (
    <div className="prose">
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Imprint
      </p>
      <h1>Imprint</h1>
      <p className="muted">Legal notice (Impressum) under German law, § 5 DDG.</p>

      <h2>Operator</h2>
      <p>
        {OWNER.name}
        <br />
        {OWNER.street}
        <br />
        {OWNER.city}
        <br />
        {OWNER.country}
      </p>

      <h2>Contact</h2>
      <p>
        Email: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>
      </p>

      <h2>Responsible for the content</h2>
      <p>
        Under § 18 (2) MStV: {OWNER.name}, address as above.
      </p>

      <h2>About this site</h2>
      <p>
        synthcoders.com is a private, non-commercial directory. It links to firmware made by other people and does not host
        firmware files. Each listing names its maker and links the original project; the makers are responsible for their
        projects and websites. If a listing is wrong or should come down, see <Link href="/about#report">Report a listing</Link>{" "}
        or write to the address above.
      </p>

      <h2>Links to other websites</h2>
      <p>
        This site links to many external websites. Their content is the responsibility of their operators. We checked the
        links when we added them; if we learn that a linked page breaks the law, we remove the link.
      </p>

      <p>
        See also the <Link href="/privacy">privacy policy</Link>.
      </p>
    </div>
  );
}
