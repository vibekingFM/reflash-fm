import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { SITE_NAME, SITE_URL, deviceTotal, firmwareOnly, source } from "@/lib/catalog";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} – custom and vibe-coded firmware for synths and music gear`,
    template: `%s · ${SITE_NAME}`,
  },
  description: `Directory of ${firmwareOnly.length}+ custom, open source and vibe-coded firmwares for ${deviceTotal} synths, samplers and grooveboxes. Pick your device, compare, install.`,
  openGraph: { siteName: SITE_NAME, type: "website" },
  alternates: { canonical: "/" },
};

const geistSans = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], display: "swap", variable: "--font-geist-mono" });

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header className="site-header">
          <div className="wrap header-row">
            <Link href="/" className="logo" aria-label={`${SITE_NAME} home`}>
              <span className="accent">re</span>flash<span className="muted">.fm</span>
            </Link>
            <nav aria-label="Main">
              <Link href="/devices">Devices</Link>
              <Link href="/new">New</Link>
              <Link href="/play">Play</Link>
              <Link href="/about">About</Link>
            </nav>
            <Link href="/submit" className="button">
              Submit firmware
            </Link>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <p>
              Catalog data starts from{" "}
              <a href={source.url} rel="noopener">
                {source.name}
              </a>{" "}
              ({source.license}) and GitHub. reflash.fm links to firmware; it does not host it. Custom firmware can void
              your warranty or brick your device. Back up first.
            </p>
            <p>
              <Link href="/submit">Submit</Link> · <Link href="/about">About and takedown</Link> ·{" "}
              <Link href="/api/catalog" prefetch={false}>Open data (JSON)</Link> ·{" "}
              <Link href="/llms.txt" prefetch={false}>llms.txt</Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
