import type { Layout, Part } from "@/lib/layouts";

type Props = {
  layout: Layout;
  height?: number | string;
  label?: string;
  /** Print the panel labels (MASTER, FX, ...). Off for small tiles. */
  labels?: boolean;
  /** Controls a cheat sheet explains, with the number shown beside them. */
  marks?: Record<string, number>;
  active?: string | null;
  onPick?: (id: string | null) => void;
  /** A picture to show on the device's display. */
  screen?: string;
};

const ACCENT = "var(--accent)";

/** Line drawing of a measured front panel (see src/lib/layouts.ts). */
export function DeviceDrawing({ layout, height = 96, label, labels = false, marks, active, onPick, screen }: Props) {
  const unit = layout.width / 1000;
  const fs = 13 * unit * (layout.width < 1000 ? 0.62 : 1);
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.3, vectorEffect: "non-scaling-stroke" } as const;

  const style = (id: string) => {
    if (active === id) return { fill: ACCENT, fillOpacity: 0.35, stroke: ACCENT, strokeWidth: 2.2, vectorEffect: "non-scaling-stroke" } as const;
    if (marks && id in marks) return { fill: ACCENT, fillOpacity: 0.12, stroke: ACCENT, strokeWidth: 1.6, vectorEffect: "non-scaling-stroke" } as const;
    return line;
  };
  const events = (id: string) =>
    onPick && marks && id in marks
      ? { onMouseEnter: () => onPick(id), onMouseLeave: () => onPick(null), onClick: () => onPick(id), style: { cursor: "pointer" } }
      : {};
  const text = (x: number, y: number, t: string, size = fs, fill = "currentColor") => (
    <text x={x} y={y} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={fill} fontFamily="var(--font-mono), monospace" opacity={0.85}>
      {t}
    </text>
  );
  const badge = (id: string, x: number, y: number) => {
    const n = marks?.[id];
    if (n == null) return null;
    const r = 11 * unit * (layout.width < 1000 ? 0.8 : 1);
    return (
      <g aria-hidden="true">
        <circle cx={x} cy={y} r={r} fill={ACCENT} />
        {text(x, y, String(n), r * 1.15, "var(--on-accent)")}
      </g>
    );
  };

  const draw = (p: Part, i: number) => {
    switch (p.kind) {
      case "frame":
        return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} {...line} fill={p.fill ? "currentColor" : "none"} fillOpacity={p.fill ? 0.08 : 0} />;
      case "screen":
        if (screen)
          return (
            <g key={i}>
              <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="#0b0b0a" />
              <image href={screen} x={p.x} y={p.y} width={p.w} height={p.h} preserveAspectRatio="xMidYMid meet" style={{ imageRendering: "pixelated" }} />
            </g>
          );
        return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth={1.3} vectorEffect="non-scaling-stroke" />;
      case "knob":
        return (
          <g key={i} {...events(p.id)}>
            <circle cx={p.x} cy={p.y} r={p.r} {...style(p.id)} />
            <line x1={p.x} y1={p.y - p.r * 0.35} x2={p.x} y2={p.y - p.r * 0.85} {...line} />
            {labels && p.label && p.ly != null && text(p.x, p.ly, p.label)}
            {badge(p.id, p.x + p.r * 0.9, p.y + p.r * 0.9)}
          </g>
        );
      case "button":
        return (
          <g key={i} {...events(p.id)}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} {...style(p.id)} />
            {labels && p.label && text(p.x + p.w / 2, p.y + p.h / 2, p.label, p.dark ? Math.min(fs * 0.62, (p.w / p.label.length) * 1.5) : fs)}
            {badge(p.id, p.x + p.w, p.y)}
          </g>
        );
      case "key": {
        const s = style(p.id);
        const plain = s === line;
        // Pill keys (FM-1) carry a light stripe like the real ones; piano keys show black keys filled.
        const pill = p.rx * 2 >= p.w;
        return (
          <g key={i} {...events(p.id)}>
            <rect
              x={p.x}
              y={p.y}
              width={p.w}
              height={p.h}
              rx={p.rx}
              {...s}
              fill={p.black && plain && !pill ? "currentColor" : s.fill}
              fillOpacity={p.black && plain && !pill ? 0.75 : "fillOpacity" in s ? s.fillOpacity : 0}
            />
            {pill && <line x1={p.x + p.w / 2} y1={p.y + p.h * 0.25} x2={p.x + p.w / 2} y2={p.y + p.h * 0.62} {...line} strokeWidth={2.4} strokeLinecap="round" />}
            {labels && p.label && text(p.x + p.w / 2, p.y + p.h + 12 * unit, p.label, fs * 0.8)}
            {badge(p.id, p.x + p.w / 2, p.y + p.h - (pill ? 12 : p.black ? 14 : 16) * unit)}
          </g>
        );
      }
      case "pad":
        return (
          <g key={i} {...events(p.id)}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} {...style(p.id)} />
            {badge(p.id, p.x + p.w, p.y)}
          </g>
        );
      case "fader":
        return (
          <g key={i} {...events(p.id)}>
            <line x1={p.x} y1={p.y1} x2={p.x} y2={p.y2} {...line} strokeWidth={2.4} />
            <rect x={p.x - 14} y={p.cap - 6} width={28} height={12} rx={2} {...style(p.id)} fill={style(p.id) === line ? "currentColor" : ACCENT} fillOpacity={style(p.id) === line ? 0.6 : 0.5} />
            {labels && p.label && text(p.x, p.y1 - 12, p.label, fs * 0.75)}
            {badge(p.id, p.x + 16, p.cap - 8)}
          </g>
        );
      case "wheel":
        return (
          <g key={i} {...events(p.id)}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={6} {...style(p.id)} />
            <line x1={p.x + 4} y1={p.y + p.h / 2} x2={p.x + p.w - 4} y2={p.y + p.h / 2} {...line} />
            {labels && p.label && text(p.x + p.w / 2, p.y - 12, p.label, fs * 0.85)}
            {badge(p.id, p.x + p.w, p.y)}
          </g>
        );
      case "text":
        return <g key={i}>{text(p.x, p.y, p.text)}</g>;
    }
  };

  return (
    <svg
      viewBox={`-4 -4 ${layout.width + 8} ${layout.height + 8}`}
      width="100%"
      height={typeof height === "number" ? height : undefined}
      style={typeof height === "number" ? undefined : { height }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="device-art"
    >
      <rect x={0} y={0} width={layout.width} height={layout.height} rx={layout.rx} {...line} />
      {layout.parts.map(draw)}
    </svg>
  );
}
