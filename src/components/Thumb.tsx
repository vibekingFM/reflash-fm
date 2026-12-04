/* eslint-disable @next/next/no-img-element -- remote images from many hosts, shown as-is */
import type { Form } from "@/lib/catalog";
import { Cover } from "./Cover";

/**
 * Real picture when there is one (a capture of the device screen, or the best README image),
 * otherwise a title card with the name and the maker.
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
  owner,
  form,
  logo,
}: {
  name: string;
  category: string;
  src?: string | null;
  height?: number | string;
  alt?: string;
  fit?: "cover" | "contain";
  /** A raw capture of the device screen: shown whole and pixel-sharp. */
  display?: boolean;
  owner?: string | null;
  form?: Form;
  /** The project's logo instead of a screenshot: shown whole on the background it needs. */
  logo?: "light" | "dark" | null;
}) {
  return (
    <span className={`thumb ${src ? (display ? "thumb-display" : "") : "thumb-illustration"}`} style={{ height }}>
      {src ? (
        <img src={src} alt={alt || `${logo ? "Logo" : "Screenshot"} of ${name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" style={{ objectFit: display || logo ? "contain" : fit, ...(logo ? { padding: "14%", background: logo === "light" ? "#f2f1ee" : undefined } : {}) }} />
      ) : (
        <Cover name={name} category={category} owner={owner} form={form} />
      )}
    </span>
  );
}
