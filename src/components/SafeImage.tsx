"use client";

import { useState, type ImgHTMLAttributes, type ReactNode } from "react";

/**
 * A firmware picture hotlinked from its project. When the maker has moved or deleted it, the drawn card
 * (fallback) shows instead of a broken image, until the daily import notices and drops the old address.
 */
export function SafeImage({ fallback, ...img }: ImgHTMLAttributes<HTMLImageElement> & { fallback: ReactNode }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- remote pictures; alt comes with the props
  return <img {...img} onError={() => setBroken(true)} />;
}
