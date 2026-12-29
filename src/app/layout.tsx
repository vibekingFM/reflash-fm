import type { Metadata } from "next";
import { DM_Mono, Sora } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { HeaderSearch } from "@/components/HeaderSearch";
import { MainNav } from "@/components/MainNav";
import { MobileMenu } from "@/components/MobileMenu";
import { MyGear } from "@/components/MyGear";
import { PageMotion } from "@/components/PageMotion";
import { SourceCredit } from "@/components/SourceCredit";
import { SynthSheet } from "@/components/SynthSheet";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SITE_NAME, SITE_URL, brands, deviceTotal, firmwareOnly, firmwares } from "@/lib/catalog";
import { deviceOptions } from "@/lib/deviceOptions";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} – custom and vibe-coded firmware for synths and music gear`,
    template: `%s · ${SITE_NAME}`,
  },
  description: `Directory of ${firmwareOnly.length}+ custom, open source and vibe-coded firmwares for ${deviceTotal} synths, samplers and grooveboxes. Pick your device, compare, install.`,
  openGraph: { siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

const sora = Sora({ subsets: ["latin"], display: "swap", variable: "--font-sora" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap", variable: "--font-dm-mono" });

/** Device names for the search: the short name, the brand for catch-all entries. */
const gearNames = Object.fromEntries(
  brands.flatMap((b) => b.devices.map((d) => [`${b.slug}/${d.slug}`, d.name.startsWith("Various") ? b.name : d.name])),
);

const synths = deviceOptions();

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" className={`${sora.variable} ${dmMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Light is the default (owner, 2026-12-10); dark only when the visitor chose it (ThemeToggle), before the first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("synthcoders:theme")==="dark")delete document.documentElement.dataset.theme}catch(e){}`,
          }}
        />
      </head>
      <body>
        <header className="site-header">
          <div className="wrap header-row">
            <Link href="/" className="logo" aria-label={`${SITE_NAME} home`}>
              synth<span className="text-accent">coders</span><span className="logo-tld text-fg-3">.com</span>
            </Link>
            <MainNav />
            <HeaderSearch total={firmwares.length} names={gearNames} />
            <MyGear devices={synths} />
            <ThemeToggle />
            <MobileMenu />
            <Link href="/submit" className="btn btn-sm btn-plain max-lg:hidden px-3 font-medium">
              Submit firmware
            </Link>
          </div>
        </header>
        <SynthSheet devices={synths} />
        <main className="wrap">
          <PageMotion>{children}</PageMotion>
        </main>
        <footer className="site-footer">
          <div className="wrap">
            <p>
              Custom firmware can void your warranty or brick your device. Back up first. We link to firmware and host none. Data from{" "}
              <SourceCredit /> and GitHub.
            </p>
            <p>
              <Link href="/submit">Submit</Link> · <Link href="/about">About</Link> · <Link href="/about#report">Report a listing</Link> ·{" "}
              <Link href="/api/catalog" prefetch={false}>Open data</Link> ·{" "}
              <Link href="/llms.txt" prefetch={false}>llms.txt</Link> · <Link href="/imprint">Imprint</Link> ·{" "}
              <Link href="/privacy">Privacy</Link>
            </p>
          </div>
        </footer>
        {/* Visitor counts without cookies (Cloudflare Web Analytics, see /privacy). The token is public; it is set as a
            build variable in Cloudflare (docs/CLOUDFLARE.md). Without it, nothing is counted. */}
        {process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN })}
          />
        )}
      </body>
    </html>
  );
}
