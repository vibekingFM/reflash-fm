/**
 * controls.json ("synthcoders-controls/1"): what each control does, page by page. One format for all: makers ship the
 * file in the root of their repository (the import reads it, scripts/controls.mjs), and the sheets we wrote from
 * makers' manuals (src/data/controls/own.json) have the same shape. The control ids are those of src/lib/layouts.ts.
 * No imports here: the import script runs this file in Node as it is.
 */
export const CONTROLS_FORMAT = "synthcoders-controls/1";

export type Control = { ids: string[]; label: string; does: string };
export type ControlPage = { id: string; name: string; lit?: string[]; controls: Control[] };
export type ControlSheet = { format: typeof CONTROLS_FORMAT; device: string; name: string; start?: string; pages: ControlPage[] };

/** A sheet and where it comes from: the maker's own file, or their manual in our words. */
export type SourcedSheet = { sheet: ControlSheet; source: string; by: "maker" | "us" };

const LABEL_MAX = 10;
const DOES_MAX = 160;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * Reads a controls.json. Takes what is right and says what is not (`problems`), so one bad line does not cost the
 * maker the whole sheet. `sheet` is null when nothing usable is left. `known`: the control ids of the device.
 */
export function parseControls(raw: unknown, device: string, known: Set<string>): { sheet: ControlSheet | null; problems: string[] } {
  const problems: string[] = [];
  const fail = (why: string) => ({ sheet: null, problems: [...problems, why] });
  if (!raw || typeof raw !== "object") return fail("not a JSON object");
  const r = raw as Record<string, unknown>;
  if (r.format !== CONTROLS_FORMAT) return fail(`"format" must be "${CONTROLS_FORMAT}"`);
  if (r.device !== device) return fail(`"device" is ${JSON.stringify(r.device)}, expected "${device}"`);
  if (!Array.isArray(r.pages)) return fail(`"pages" must be a list`);
  const idList = (v: unknown, where: string) =>
    (Array.isArray(v) ? v : []).filter((id): id is string => {
      if (typeof id === "string" && known.has(id)) return true;
      problems.push(`${where}: no control "${String(id).slice(0, 20)}" on this device`);
      return false;
    });

  const pages: ControlPage[] = [];
  for (const [i, p] of r.pages.slice(0, 40).entries()) {
    const id = str(p?.id, 40) || `page${i + 1}`;
    if (pages.some((x) => x.id === id)) {
      problems.push(`${id}: page id used twice`);
      continue;
    }
    const controls: Control[] = [];
    for (const c of Array.isArray(p?.controls) ? p.controls.slice(0, 80) : []) {
      const ids = idList(c?.ids, id);
      const label = str(c?.label, 40);
      const does = str(c?.does, DOES_MAX);
      if (!ids.length || !label || !does) problems.push(`${id}: a control needs "ids", "label" and "does"`);
      else if (label.length > LABEL_MAX) problems.push(`${id}: label "${label}" is longer than ${LABEL_MAX} characters`);
      else controls.push({ ids, label, does });
    }
    if (!controls.length) {
      problems.push(`${id}: no controls`);
      continue;
    }
    const lit = p.lit === undefined ? [] : idList(p.lit, `${id} lit`);
    pages.push({ id, name: str(p.name, 24) || id, ...(lit.length ? { lit } : {}), controls });
  }
  if (!pages.length) return fail("no usable page");
  const start = str(r.start, 200);
  return { sheet: { format: CONTROLS_FORMAT, device, name: str(r.name, 60), ...(start ? { start } : {}), pages }, problems };
}

/**
 * The page the firmware has open, by its button lights. Only the buttons some page names in `lit` count: PLAY, REC or
 * SAVE often glow for reasons of their own. Null when the lights match no page. When several pages share the same
 * lights and `current` is one of them, it stays (the visitor picked it).
 */
export function pageForLights(sheet: ControlSheet, lights: ReadonlySet<string>, current?: string): string | null {
  const counted = new Set(sheet.pages.flatMap((p) => p.lit ?? []));
  const on = [...counted].filter((id) => lights.has(id));
  const hits = sheet.pages.filter((p) => p.lit && p.lit.length === on.length && p.lit.every((id) => lights.has(id)));
  if (!hits.length) return null;
  return hits.some((p) => p.id === current) ? current! : hits[0].id;
}
