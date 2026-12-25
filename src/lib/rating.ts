/** Visitors' stars for one firmware (src/app/api/rating). */
export type Rating = { average: number; count: number };
export type Ratings = Record<string, Rating>;

/**
 * For ranking: an average that starts at a middling value and only moves away from it as ratings come in, so a single
 * five-star vote does not top the list.
 */
export const weighted = (r: Rating) => (r.average * r.count + 3.5 * 5) / (r.count + 5);
