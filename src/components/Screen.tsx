/**
 * Illustrative device display for a firmware card. Placeholder until the developer
 * supplies a real screenshot via the synthcoders.json manifest.
 */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const INK = "#ECEAE4";
const ACCENT = "#a9d1ce";

export function Screen({ name, category, height = 72 }: { name: string; category: string; height?: number }) {
  const h = hash(name);
  const r = (i: number, mod: number) => ((h >>> (i % 24)) + i * 7919) % mod;
  const body: React.ReactNode[] = [];

  switch (category) {
    case "Synth":
    case "Effects": {
      let d = "M4 38";
      const f1 = 5 + r(1, 5);
      const f2 = 20 + r(2, 25);
      for (let x = 4; x <= 124; x += 2) d += ` L${x} ${(38 - Math.sin(x / f1) * 14 * Math.cos(x / f2)).toFixed(1)}`;
      body.push(<path key="w" d={d} fill="none" stroke={INK} strokeWidth={1.1} />);
      break;
    }
    case "Groovebox":
    case "Sequencer":
      for (let k = 0; k < 16; k++)
        body.push(<rect key={k} x={4 + k * 7.6} y={26} width={6} height={12} fill={(h >>> k) & 1 ? INK : "none"} stroke={INK} strokeWidth={0.8} />);
      body.push(<rect key="p" x={4 + r(3, 16) * 7.6} y={22} width={6} height={2} fill={ACCENT} />);
      break;
    case "Drums":
      for (let row = 0; row < 4; row++)
        for (let k = 0; k < 16; k++)
          body.push(<circle key={`${row}-${k}`} cx={20 + k * 6.6} cy={22 + row * 10} r={(h >>> ((row * 16 + k) % 31)) & 1 ? 2.2 : 0.8} fill={INK} />);
      break;
    case "Sampler":
      for (let x = 0; x < 60; x++) {
        const v = 2 + Math.abs(Math.sin(x * (1.3 + r(4, 9) / 10)) * Math.sin(x / 9)) * 16;
        body.push(<rect key={x} x={4 + x * 2} y={(36 - v).toFixed(1)} width={1.2} height={(v * 2).toFixed(1)} fill={INK} />);
      }
      body.push(<rect key="a" x={20 + r(5, 30)} y={16} width={1} height={40} fill={ACCENT} />);
      break;
    case "Generative":
      body.push(
        <circle key="o1" cx={64} cy={38} r={20} fill="none" stroke={INK} strokeWidth={0.8} />,
        <circle key="o2" cx={64} cy={38} r={11} fill="none" stroke={INK} strokeWidth={0.8} />,
        <circle key="p1" cx={64 + 20 * Math.cos(h)} cy={38 + 20 * Math.sin(h)} r={3} fill={ACCENT} />,
        <circle key="p2" cx={64 + 11 * Math.cos(h / 3)} cy={38 + 11 * Math.sin(h / 3)} r={2.4} fill={INK} />,
      );
      break;
    case "Tool":
      ["> connect", "> backup ok", "> flash 100%"].forEach((t, i) =>
        body.push(
          <text key={i} x={6} y={28 + i * 11} fill={i === 2 ? ACCENT : INK} fontFamily="monospace" fontSize={8}>
            {t}
          </text>,
        ),
      );
      break;
    default:
      for (let k = 0; k < 6; k++) {
        const v = 8 + r(k + 6, 30);
        body.push(<rect key={k} x={10 + k * 19} y={52 - v} width={12} height={v} fill={k === r(9, 6) ? ACCENT : INK} />);
      }
  }

  return (
    <svg viewBox="0 0 128 64" width="100%" height={height} aria-hidden="true" className="screen">
      <rect width={128} height={64} rx={4} fill="#111110" />
      <text x={4} y={10} fill={INK} fontFamily="monospace" fontSize={8}>
        {name.toUpperCase().slice(0, 18)}
      </text>
      <line x1={3} y1={13} x2={125} y2={13} stroke={INK} strokeWidth={0.5} />
      {body}
    </svg>
  );
}
