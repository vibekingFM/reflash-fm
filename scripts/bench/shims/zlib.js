import { Buffer } from "buffer";
import { gunzipSync as gu, gzipSync as gz, unzlibSync, zlibSync } from "fflate";
const level = (o) => ({ level: o?.level ?? 6 });
export const gzipSync = (b, o) => Buffer.from(gz(b, { ...level(o), mtime: 0 })), deflateSync = (b, o) => Buffer.from(zlibSync(b, level(o)));
export const gunzipSync = (b, o) => { const d = gu(b); if (o?.maxOutputLength && d.length > o.maxOutputLength) throw new Error("too long"); return Buffer.from(d); }, inflateSync = (b) => Buffer.from(unzlibSync(b));
