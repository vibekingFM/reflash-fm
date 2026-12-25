"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { picName } from "./picName";

/**
 * Lets a picture travel into the page a click opens. The picture gets its name only with that click, because one
 * firmware can stand on a page twice and a name may exist once. Give `name` to its ViewTransition and `carry` to the links.
 */
export function useCarry(id: string) {
  const [on, setOn] = useState(false);
  return { name: on ? picName(id) : undefined, carry: () => flushSync(() => setOn(true)) };
}
