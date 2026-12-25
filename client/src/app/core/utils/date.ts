/** Local date as YYYY-MM-DD, optionally offset by whole days. */
export function dayKey(offsetDays = 0): string {
  const date = new Date(Date.now() + offsetDays * 864e5);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
