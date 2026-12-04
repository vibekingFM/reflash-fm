/** How a firmware picture sits in its frame: screen captures pixel-sharp, logos whole on a fitting card. */
export function imageClass(img: { display?: boolean; logo?: "light" | "dark" | null }, cover = true) {
  if (img.display) return "object-contain [image-rendering:pixelated]";
  if (img.logo) return `object-contain p-[14%] ${img.logo === "light" ? "bg-[#f2f1ee]" : "bg-[#0b0b0a]"}`;
  return cover ? "object-cover" : "object-contain";
}
