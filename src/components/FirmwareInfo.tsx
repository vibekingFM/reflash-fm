import Link from "next/link";
import { controlsFor } from "@/data/controls";
import { INSTALL_DEVICES, deviceHref, deviceTitle, feedbackUrl, notesUrl, relativeDays, websiteOf, type Brand, type Device, type Firmware } from "@/lib/catalog";
import { layoutFor } from "@/lib/layouts";
import { OWNER } from "@/lib/legal";
import { ControlsMap } from "./ControlsMap";
import { FirmwareFacts } from "./FirmwareFacts";
import { FirmwareLinks } from "./FirmwareLinks";
import { FirmwareTabs, type InfoTab } from "./FirmwareTabs";
import { FlashWarning } from "./FlashWarning";
import { Installer } from "./Installer";
import { MakerInstallLink } from "./MakerInstallLink";

/** Everything about a firmware under its picture: what it does, its buttons, and how it gets onto the synth. */
export function FirmwareInfo({ f, brand, device, running = false }: { f: Firmware; brand: Brand; device: Device; running?: boolean }) {
  const key = `${f.brand}/${f.device}`;
  const layout = layoutFor(key);
  const sheet = controlsFor(f.id);
  const tabs: InfoTab[] = [{ value: "about", label: "What it does", panel: <About f={f} /> }];
  if (layout && sheet) tabs.push({ value: "controls", label: "Buttons", panel: <ControlsMap layout={layout} sheet={sheet} name={f.name} device={deviceTitle(brand, device)} /> });
  if (canInstall(f)) tabs.push({ value: "install", label: "Install", panel: <Install f={f} /> });
  return <FirmwareTabs name={f.name} tabs={tabs} initial={running && layout && sheet ? "controls" : undefined} />;
}

/** A package of ours, or the maker's own browser installer (own entries such as SHRUB have only that). */
export const canInstall = (f: Firmware) => Boolean(INSTALL_DEVICES[`${f.brand}/${f.device}`] && (f.installPage || (f.install && f.installHere)));

function About({ f }: { f: Firmware }) {
  const g = f.github;
  const text = f.facts?.length ? <FirmwareFacts facts={f.facts} /> : f.about ? <p className="m-0 max-w-[64ch] text-[17px] leading-relaxed text-fg-2">{f.about}</p> : null;
  return (
    <div className={`grid items-start gap-x-14 gap-y-7 ${text ? "lg:grid-cols-[minmax(0,1fr)_300px]" : "max-w-[640px]"}`}>
      {text}
      <FirmwareLinks name={f.name} set={{ links: f.links, website: websiteOf(f) ?? (g ? null : f.url), source: g ? f.url : null, notes: notesUrl(f), feedback: feedbackUrl(f) }} />
    </div>
  );
}

/** The numbers of a firmware, beside its picture. */
export function FirmwareNumbers({ f }: { f: Firmware }) {
  const g = f.github;
  // Own entries (not on GitHub, src/data/own-entries.json) show the maker's version and license instead.
  const released = g ? (g.release ? relativeDays(g.release.date) : "No release yet") : f.version ? relativeDays(f.version.date) : null;
  const numbers = (
    [
      ["Released", released],
      ["Last change", relativeDays(g?.pushedAt)],
      ["License", g ? (g.license ?? "Not stated") : f.licenseNote],
      ["GitHub stars", g?.stars?.toLocaleString("en-US")],
      ["Price", f.paid ? "Paid" : null],
    ] as [string, string | null | undefined][]
  ).filter((x): x is [string, string] => Boolean(x[1]));
  return (
    <dl className="mx-0 mt-8 mb-0 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 max-sm:mt-6 max-sm:pt-5 @lg:grid-cols-4">
      {numbers.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[14px] text-fg-3">{label}</dt>
          <dd className="m-0 mt-0.5 text-[16px] font-semibold tracking-[-0.01em] break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Install({ f }: { f: Firmware }) {
  const key = `${f.brand}/${f.device}`;
  const device = INSTALL_DEVICES[key]!;
  // Owner's decision ("Maker zuerst"): the maker's own installer first; ours only where there is none.
  const maker = f.github?.owner ?? f.maker?.name ?? "The maker";
  const own = f.installHere && f.install;
  return (
    <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">
        {f.installPage && (
          <div className="tile p-7 max-sm:p-5">
            <p className="m-0 mb-5 text-[17px] leading-normal text-pretty">
              {maker} has an installer just for {f.name}. It can also set up sounds and settings, so the install happens there. You need Chrome or Edge on a computer and a USB cable.
            </p>
            {device.model === "FM-1" && <FlashWarning />}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <MakerInstallLink href={f.installPage}>Open the installer</MakerInstallLink>
              <span className="text-[14px] text-fg-3">Opens {new URL(f.installPage).host}</span>
            </div>
          </div>
        )}
        {own && f.installPage && <h3 className="mt-8 mb-4 text-[19px]">Or install it from here</h3>}
        {own && <Installer pkg={f.install!} pkgPath={`/api/package/${f.id}`} firmwareName={f.name} device={device} sourceHref={f.url} />}
      </div>
      <ul className="m-0 grid list-none gap-4 p-0 text-[15px] leading-normal text-fg-2">
        <li>
          <strong className="block text-fg">Back up first</strong>
          Custom firmware can erase your projects. <Link href="/about#safety">How to stay safe</Link>
        </li>
        <li>
          <strong className="block text-fg">Going back</strong>
          {key === "m-vave/fm-1" ? (
            <>
              You can always <Link href={`${deviceHref(f.brand, f.device)}#official`}>return to the official firmware</Link>.
            </>
          ) : (
            "To go back to the official firmware, use M-VAVE's update tool."
          )}
        </li>
        <li>
          <strong className="block text-fg">Something wrong?</strong>
          {f.github && (
            <>
              Other owners report problems in the{" "}
              <a href={`${f.url}/issues`} rel="noopener">
                project&apos;s issues on GitHub
              </a>
              .{" "}
            </>
          )}
          {own && !f.installPage && (
            <>
              If installing from here goes wrong, tell us, not the maker: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
            </>
          )}
        </li>
      </ul>
    </div>
  );
}
