import type { Package } from "./catalog";
import { packageIdentity, sha256Hex, updateImage } from "./fm1-update";

// A visitor's own .fwsc file. A package from the catalog is compared with its known checksum; this one has none, so the
// checksums the format carries itself are used: over the header (+0), over the list of parts (+2), the length (+4),
// and one per part (+4 in its entry). They show that the file is whole, not that the firmware in it is any good.
// Checked against packages from the catalog and M-VAVE's own 016 on 2026-12-25; only the two parts every package has
// are compared, because M-VAVE's extra parts count theirs differently.
const HEAD = 0x40;
const ENTRY = 0x50;
const FLASH = 0;
const LOADER = 100;

const u16 = (b: Uint8Array, o: number) => b[o] | (b[o + 1] << 8);
const u32 = (b: Uint8Array, o: number) => (u16(b, o) | (u16(b, o + 2) << 16)) >>> 0;

function crc16(b: Uint8Array) {
  let c = 0;
  for (const x of b) {
    c ^= x << 8;
    for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff;
  }
  return c;
}

function unmask(b: Uint8Array) {
  let key = 0xffff;
  return b.map((x) => {
    const y = x ^ (key & 0xff);
    key = ((key << 1) ^ (key & 0x8000 ? 0x1021 : 0)) & 0xffff;
    return y;
  });
}

function isWhole(raw: Uint8Array): boolean {
  const image = updateImage(raw);
  const head = unmask(image.subarray(0, HEAD));
  const count = u16(head, 8);
  const list = image.subarray(HEAD, HEAD + count * ENTRY);
  if (crc16(head.subarray(2)) !== u16(head, 0) || crc16(list) !== u16(head, 2) || u32(head, 4) !== image.length) return false;
  const good = new Set<number>();
  for (let k = 0; k < count; k++) {
    const e = unmask(list.subarray(k * ENTRY, (k + 1) * ENTRY));
    const type = u16(e, 0);
    if (type !== FLASH && type !== LOADER) continue;
    const at = u32(e, 8);
    const size = u32(e, 12);
    if (!size || at + size > image.length || crc16(image.subarray(at, at + size)) !== u32(e, 4)) return false;
    good.add(type);
  }
  return good.has(FLASH) && good.has(LOADER);
}

/** What the installer needs to know about the file, or why it cannot be installed from here. */
export async function readOwnPackage(name: string, raw: Uint8Array): Promise<{ pkg: Package } | { problem: string }> {
  const product = packageIdentity(raw);
  if (!product) return { problem: `${name} is not an update package for the FM-1 or SMK-37.` };
  if (!isWhole(raw)) return { problem: `${name} is damaged or incomplete, so it cannot be installed. Build or download it again.` };
  // version 099 is how bootloader packages identify themselves (scripts/packages.mjs)
  if (/_099$/.test(product)) return { problem: `${name} is a bootloader, not a firmware. Use the installer its maker gives you.` };
  return { pkg: { url: "", file: name, version: product.split("_")[1], source: "own", size: raw.length, sha256: await sha256Hex(raw), product } };
}
