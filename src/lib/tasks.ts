import type { Item } from "./database.types";

export const LIST_NAME_MAX = 80;
export const ITEM_TEXT_MAX = 500;

export type ItemFilter = "all" | "open" | "done";

export function filterItems(items: Item[], filter: ItemFilter): Item[] {
  if (filter === "all") return items;
  return items.filter((item) => item.done === (filter === "done"));
}

/** Open items first, then done ones; oldest first within each group. */
export function sortItems(items: Item[]): Item[] {
  return [...items].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      a.created_at.localeCompare(b.created_at) ||
      a.id.localeCompare(b.id),
  );
}

/** The user's local calendar date as YYYY-MM-DD. */
export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** An open item is overdue from the day after its due date. */
export function isOverdue(item: Pick<Item, "done" | "due_date">, today: string): boolean {
  return !item.done && item.due_date !== null && item.due_date < today;
}

export function formatDueDate(dueDate: string, today: string): string {
  if (dueDate === today) return "Today";
  const date = new Date(`${dueDate}T00:00:00Z`);
  const daysAway = (date.getTime() - new Date(`${today}T00:00:00Z`).getTime()) / 86_400_000;
  if (daysAway === 1) return "Tomorrow";
  if (daysAway === -1) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    ...(dueDate.slice(0, 4) !== today.slice(0, 4) && { year: "numeric" }),
    timeZone: "UTC",
  }).format(date);
}

export const ARCH_TEETH = 16;

/** Teeth to fill for a list's progress. Only an entirely finished list fills the arch. */
export function filledTeeth(done: number, total: number): number {
  if (total === 0 || done === 0) return 0;
  if (done >= total) return ARCH_TEETH;
  return Math.min(ARCH_TEETH - 1, Math.max(1, Math.round((done / total) * ARCH_TEETH)));
}
