"use client";

import { useEffect, useState } from "react";
import type { Rating, Ratings } from "./rating";
import { keep, recall } from "./remembered";

/**
 * All visitors' ratings and this visitor's own, for lists. The last ones seen (or those the page was built with) show at
 * once and the fresh ones replace them. `on` turns false where the ratings database is missing, so no list offers a
 * vote that cannot be saved.
 */
export function useRatings(initial: Ratings = {}) {
  const [ratings, setRatings] = useState<Ratings>(initial);
  const [mine, setMine] = useState<Record<string, number>>({});
  const [on, setOn] = useState(true);
  useEffect(() => {
    let live = true;
    Promise.resolve(recall<Ratings>("ratings")).then((old) => live && old && setRatings(old));
    Promise.resolve(recall<Record<string, number>>("my-ratings")).then((own) => live && own && setMine(own));
    fetch("/api/rating?all=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((r: Ratings | null) => {
        if (!live) return;
        if (!r) return setOn(false);
        setRatings(r);
        keep("ratings", r);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const rated = (id: string, r: Rating, stars: number) => {
    const all = { ...ratings, [id]: r };
    const own = { ...mine, [id]: stars };
    setRatings(all);
    setMine(own);
    keep("ratings", all);
    keep("my-ratings", own);
  };
  return { ratings, mine, on, rated };
}
