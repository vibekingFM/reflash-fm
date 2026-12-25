"use client";

import { useSyncExternalStore } from "react";

const none = () => () => {};

/** The address this site runs on, so a copied link also works on a preview. */
export const useOrigin = (fallback: string) => useSyncExternalStore(none, () => location.origin, () => fallback);
