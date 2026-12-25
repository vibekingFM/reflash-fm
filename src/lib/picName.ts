/** The name a firmware's picture carries from a list into its page (React's ViewTransition). */
export const picName = (id: string) => `pic-${id.replace(/[^a-z0-9]/gi, "-")}`;
