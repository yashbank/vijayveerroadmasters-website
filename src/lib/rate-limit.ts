import "server-only";

// A light brake on repeat sending. Each server copy counts by itself, so this slows
// robots down rather than stopping every one of them.
const WINDOW = 10 * 60_000;
const ALLOWED = 5;
const seen = new Map<string, number[]>();

export function tooManyTries(visitor: string, now = Date.now()): boolean {
  if (seen.size > 5000) seen.clear();
  const recent = (seen.get(visitor) ?? []).filter((time) => now - time < WINDOW);
  recent.push(now);
  seen.set(visitor, recent);
  return recent.length > ALLOWED;
}
