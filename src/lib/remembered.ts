// Client only: the last stars and likes this browser saw, kept in localStorage. Lists show them at
// once on the next visit while the fresh numbers load (the database may need a moment to wake up).
const PREFIX = "synthcoders:";

export function recall<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function keep(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // storage full or blocked: the numbers simply load fresh next time
  }
}
