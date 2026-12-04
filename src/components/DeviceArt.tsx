import type { Form } from "@/lib/catalog";
import { layoutFor } from "@/lib/layouts";
import { DeviceDrawing } from "./DeviceDrawing";

const ACCENT = "var(--accent)";

/**
 * Line drawing of a device: the measured panel when we have one (device = "brand/device"),
 * otherwise a generic drawing of its form factor. No product photos, no logos.
 */
export function DeviceArt({ form, height = 56, label, device }: { form: Form; height?: number; label?: string; device?: string }) {
  const layout = device ? layoutFor(device) : undefined;
  if (layout) return <DeviceDrawing layout={layout} height={height} label={label} labels={height >= 90} />;
  const parts: React.ReactNode[] = [];
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.3 } as const;
  const hit = { fill: ACCENT, stroke: ACCENT, strokeWidth: 1.3 } as const;

  if (form === "keys") {
    parts.push(<rect key="s" x={12} y={14} width={24} height={10} rx={1} {...line} />);
    for (let k = 0; k < 4; k++) parts.push(<circle key={`k${k}`} cx={48 + k * 14} cy={19} r={4} {...line} />);
    for (let k = 0; k < 14; k++) parts.push(<rect key={`w${k}`} x={10 + k * 7.2} y={30} width={6.2} height={22} {...line} />);
    for (const k of [0, 1, 3, 4, 5, 7, 8, 10, 11, 12])
      parts.push(<rect key={`b${k}`} x={14.5 + k * 7.2} y={30} width={3.6} height={12} fill="currentColor" />);
  } else if (form === "pads") {
    parts.push(<rect key="s" x={12} y={14} width={36} height={18} rx={1} {...line} />);
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++)
        parts.push(<rect key={`p${r}${c}`} x={60 + c * 12.5} y={13 + r * 11} width={10} height={9} rx={1.5} {...(r === 1 && c === 2 ? hit : line)} />);
    parts.push(<circle key="k1" cx={20} cy={44} r={5} {...line} />, <circle key="k2" cx={38} cy={44} r={5} {...line} />);
  } else if (form === "steps") {
    parts.push(<rect key="s" x={12} y={13} width={30} height={14} rx={1} {...line} />);
    for (let k = 0; k < 4; k++) parts.push(<circle key={`k${k}`} cx={56 + k * 15} cy={20} r={5} {...line} />);
    for (let k = 0; k < 16; k++)
      parts.push(<rect key={`t${k}`} x={10 + k * 6.4} y={40} width={4.6} height={8} rx={1} {...(k % 4 === 0 ? hit : line)} />);
  } else if (form === "grid") {
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 8; c++)
        parts.push(<rect key={`g${r}${c}`} x={12 + c * 10} y={14 + r * 10.5} width={8} height={8} rx={1.5} {...((r + c) % 5 === 0 ? hit : line)} />);
    parts.push(<circle key="k1" cx={102} cy={22} r={6} {...line} />, <circle key="k2" cx={102} cy={44} r={6} {...line} />);
  } else if (form === "pocket") {
    parts.push(<rect key="s" x={12} y={13} width={46} height={26} rx={2} {...line} />);
    for (let k = 0; k < 3; k++) parts.push(<circle key={`k${k}`} cx={72 + k * 14} cy={20} r={5} {...line} />);
    for (let k = 0; k < 6; k++) parts.push(<rect key={`b${k}`} x={66 + (k % 3) * 14} y={32 + Math.floor(k / 3) * 10} width={10} height={7} rx={1.5} {...(k === 4 ? hit : line)} />);
    for (let k = 0; k < 8; k++) parts.push(<rect key={`r${k}`} x={12 + k * 6} y={44} width={4.5} height={6} rx={1} {...line} />);
  } else {
    for (let k = 0; k < 3; k++) parts.push(<circle key={`k${k}`} cx={30 + k * 30} cy={24} r={7} {...line} />);
    for (let k = 0; k < 3; k++) parts.push(<circle key={`j${k}`} cx={30 + k * 30} cy={44} r={3} {...(k === 1 ? hit : line)} />);
  }

  return (
    <svg viewBox="0 0 120 64" width="100%" height={height} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="device-art">
      <rect x={4} y={8} width={112} height={50} rx={5} {...line} />
      {parts}
    </svg>
  );
}
