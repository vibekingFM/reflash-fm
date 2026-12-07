import type { DeviceOption } from "@/components/SynthPicker";
import { popularDevices } from "@/lib/catalog";

/** Every device with firmware, as the synth picker offers it (start page and /devices). */
export function deviceOptions(): DeviceOption[] {
  return popularDevices()
    .filter(({ device }) => device.firmwareCount > 0)
    .map(({ brand, device }) => {
      const various = device.name.startsWith("Various");
      return {
        key: `${brand.slug}/${device.slug}`,
        label: various ? device.name : `${brand.name} ${device.name}`,
        short: various ? brand.name : device.name,
        brand: brand.name,
        form: device.form,
        firmwareCount: device.firmwareCount,
        choice: !various,
      };
    });
}
