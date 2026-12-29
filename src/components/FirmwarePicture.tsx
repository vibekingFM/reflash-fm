import type { FirmwareCard } from "@/lib/catalog";
import { imageClass } from "@/lib/imageClass";
import { SafeImage } from "./SafeImage";
import { Thumb } from "./Thumb";

/** A firmware's picture filling its frame, or the drawn title card when it has none or the picture is gone. */
export function FirmwarePicture({ c, className = "" }: { c: FirmwareCard; className?: string }) {
  const drawn = (
    <span className="flex h-full w-full items-center [&_.thumb]:mb-0 [&_.thumb]:rounded-none">
      <Thumb name={c.name} category={c.category} owner={c.owner} form={c.form} height="100%" />
    </span>
  );
  return (
    <span className={`block overflow-hidden bg-[#0b0b0a] ${className}`}>
      {c.image ? (
        <SafeImage src={c.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className={`h-full w-full ${imageClass(c)}`} fallback={drawn} />
      ) : (
        drawn
      )}
    </span>
  );
}
