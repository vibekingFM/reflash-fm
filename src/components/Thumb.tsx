/* eslint-disable @next/next/no-img-element -- remote images from many hosts, shown as-is */
import { Screen } from "./Screen";

/**
 * Real picture when there is one (a capture of the device screen, or the best README image),
 * otherwise the display illustration.
 * Images are hotlinked from the project's own repository.
 */
export function Thumb({
  name,
  category,
  src,
  height = 120,
  alt,
  fit = "cover",
  display = false,
}: {
  name: string;
  category: string;
  src?: string | null;
  height?: number;
  alt?: string;
  fit?: "cover" | "contain";
  /** A raw capture of the device screen: shown whole and pixel-sharp. */
  display?: boolean;
}) {
  return (
    <span className={`thumb ${src ? (display ? "thumb-display" : "") : "thumb-illustration"}`} style={{ height }}>
      {src ? (
        <img src={src} alt={alt || `Screenshot of ${name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" style={{ objectFit: display ? "contain" : fit }} />
      ) : (
        <Screen name={name} category={category} height={height} />
      )}
    </span>
  );
}
