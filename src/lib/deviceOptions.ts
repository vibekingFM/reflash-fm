import { brands, firmwareOnly, popularDevices, toCard, type Form } from "@/lib/catalog";

export type DeviceOption = {
  key: string; // "brand/device"
  label: string; // "M-VAVE FM-1"
  short: string; // "FM-1"
  brand: string; // "M-VAVE"
  form: Form;
  firmwareCount: number;
  /** The browser player runs its firmwares. */
  plays: boolean;
};

/** Every synth one can pick; catch-all entries such as "Various Polyend devices" are none (see otherMakers). */
export function deviceOptions(): DeviceOption[] {
  const playable = new Set(firmwareOnly.filter((f) => toCard(f).player).map((f) => `${f.brand}/${f.device}`));
  return popularDevices()
    .filter(({ device }) => device.firmwareCount > 0 && !device.name.startsWith("Various"))
    .map(({ brand, device }) => {
      const key = `${brand.slug}/${device.slug}`;
      return { key, label: `${brand.name} ${device.name}`, short: device.name, brand: brand.name, form: device.form, firmwareCount: device.firmwareCount, plays: playable.has(key) };
    });
}

/** Makers without a synth of their own in that list: their firmwares stand together on the maker's page. */
export const otherMakers = () => brands.filter((b) => b.devices.some((d) => d.count > 0) && b.devices.every((d) => d.name.startsWith("Various"))).map((b) => ({ href: `/${b.slug}`, name: b.name }));
