import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_UPDATED, OWNER } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What synthcoders.com stores, what it does not, and your rights under the GDPR.",
  alternates: { canonical: "/privacy" },
};

const STORAGE: [string, string, string][] = [
  ["sc_voter (cookie)", "Set only when you rate a firmware: a random ID so that each browser votes once. No name, no tracking.", "1 year"],
  ["admin cookies", "Only for the site owner when signed in to the admin area.", "30 days"],
  ["synthcoders:theme", "Light or dark colours, if you switched.", "until you delete it"],
  ["synthcoders:my-devices", "The devices you picked, so the site opens on your gear.", "until you delete it"],
  ["synthcoders:hearts", "The firmwares you marked with the heart, so you find them again. Never sent to us and never counted.", "until you delete it"],
  ["synthcoders:ratings, :my-ratings", "The last star ratings this browser saw, and your own ratings, so lists show them at once.", "until you delete it"],
];

export default function PrivacyPage() {
  return (
    <div className="prose">
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Privacy
      </p>
      <h1>Privacy policy</h1>
      <p className="muted">Last updated {LEGAL_UPDATED}.</p>

      <h2>In short</h2>
      <p>
        No ads, no tracking, no third-party cookies. We count visits with Vercel Web Analytics, which uses no cookies and
        cannot recognise you on another day. You can use the whole site without an account. That is also why there is no
        cookie banner: the site only stores what it needs to work, and only in your browser or when you rate or like
        something.
      </p>

      <h2>Who is responsible</h2>
      <p>
        {OWNER.name}, {OWNER.street}, {OWNER.city}, {OWNER.country}. Email:{" "}
        <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. See also the <Link href="/imprint">imprint</Link>.
      </p>

      <h2>Hosting and server logs</h2>
      <p>
        The site runs on Vercel (Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA). When you open a page, your
        browser sends technical data that the host records for a limited time: IP address, date and time, the page, the
        referring page and the browser. We use this only to deliver the site and keep it secure (Art. 6 (1) (f) GDPR). Vercel
        processes the data for us under a data processing agreement. Data can reach the USA; Vercel is certified under the
        EU-US Data Privacy Framework, and the agreement includes the EU Standard Contractual Clauses.
      </p>

      <h2>Visitor statistics</h2>
      <p>
        To see how many people use the site and which pages help them, we use Vercel Web Analytics, run by our host Vercel
        (see above). A small script, served from our own domain, reports each page view: the page, the referring website,
        your country (worked out from the IP address, which is not stored), the browser, the operating system and the
        device type. It sets no cookies and stores nothing in your browser. To tell visitors apart within one day, Vercel
        uses a hash of the request that is discarded after 24 hours, so you cannot be recognised across days or across
        websites. We only see totals, never single people. Legal basis: Art. 6 (1) (f) GDPR (our interest in knowing how
        the site is used, so we can improve it). The data processing agreement with Vercel covers this too.
      </p>

      <h2>Star ratings</h2>
      <p>
        When you rate a firmware, we store which firmware, your rating, the random ID from the cookie{" "}
        <code>sc_voter</code> and a salted one-way hash of your IP address. The hash cannot be turned back into the address;
        it only limits how many votes one network can cast, so ratings stay fair. We do not store your IP address itself or
        anything that names you. Legal basis: Art. 6 (1) (f) GDPR (fair, honest ratings) and, for the cookie, § 25 (2) no. 2
        TDDDG. The database is Neon (Databricks, Inc., USA), which processes the data for us under a data processing agreement
        with the EU Standard Contractual Clauses. To remove a rating, write to us. The heart in the lists is different: it
        stays in your browser only (see below) and we never learn about it.
      </p>

      <h2>Cookies and storage in your browser</h2>
      <p>
        Everything below is needed for a function you use (§ 25 (2) no. 2 TDDDG). The entries starting with{" "}
        <code>synthcoders:</code> stay in your browser and are never sent to us. You can delete all of it in your browser
        settings at any time.
      </p>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Purpose</th>
            <th>Kept for</th>
          </tr>
        </thead>
        <tbody>
          {STORAGE.map(([name, purpose, kept]) => (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              <td>{purpose}</td>
              <td>{kept}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Pictures and firmware packages</h2>
      <p>
        Screenshots and the small pictures of makers are delivered from our own server, so opening a page does not contact
        GitHub or any other site. When you install a firmware, the browser installer talks to your device over USB on your
        computer; the firmware package is passed through our server from the project&apos;s GitHub release. We do not store
        anything about your device.
      </p>

      <h2>Browser player and emulators</h2>
      <p>
        Some firmwares can be tried in the browser. The emulator or player loads only when you press Start or Play, and it
        comes from its author&apos;s website (for example GitHub Pages, GitHub Inc., USA). That website then receives your IP
        address and its own privacy policy applies.
      </p>

      <h2>Links to other websites</h2>
      <p>
        Links to makers, repositories and other sites send no data until you click them. After that, the other site&apos;s
        privacy policy applies.
      </p>

      <h2>Email</h2>
      <p>
        If you write to us, we use your address and message only to answer, and delete them when they are no longer needed
        (Art. 6 (1) (f) GDPR). Our email is hosted by ALL-INKL.COM (Neue Medien Münnich, Hauptstraße 68, 02742 Friedersdorf,
        Germany).
      </p>

      <h2>Your rights</h2>
      <p>
        You have the right to access your data, to have it corrected or deleted, to restrict its processing, to data
        portability, and to object to processing based on Art. 6 (1) (f) GDPR. Write to the email address above. You can also
        complain to a data protection authority, for example the Bavarian authority BayLDA (Bayerisches Landesamt für
        Datenschutzaufsicht, Promenade 18, 91522 Ansbach, Germany).
      </p>
    </div>
  );
}
