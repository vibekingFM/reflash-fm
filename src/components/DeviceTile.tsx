import Link from "next/link";
import { type Brand, type Device, deviceHref } from "@/lib/catalog";
import { DeviceArt } from "./DeviceArt";

export function DeviceTile({ brand, device }: { brand: Brand; device: Device }) {
  const various = device.name.startsWith("Various");
  const tools = device.count - device.firmwareCount;
  return (
    <Link href={deviceHref(brand.slug, device.slug)} className="device-tile">
      <DeviceArt form={device.form} height={52} />
      <span className="brand">{brand.name}</span>
      <span className="name">{various ? "Various devices" : device.name}</span>
      <span className="count">
        {device.firmwareCount} firmware{device.firmwareCount === 1 ? "" : "s"}
        {tools > 0 ? ` · ${tools} tool${tools === 1 ? "" : "s"}` : ""}
      </span>
    </Link>
  );
}
