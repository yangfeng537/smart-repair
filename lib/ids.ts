export function makeRepairCode(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(
    now.getDate()
  )}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `R-${date}-${rand}`;
}
