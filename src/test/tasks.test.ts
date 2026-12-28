import { describe, expect, it } from "vitest";

import type { Item } from "@/lib/database.types";
import { ARCH_TEETH, filledTeeth, filterItems, isOverdue, sortItems } from "@/lib/tasks";

const item = (id: string, done: boolean, created_at: string): Item => ({
  id,
  done,
  created_at,
  list_id: "list",
  user_id: "user",
  text: id,
  due_date: null,
});

const items = [
  item("old-done", true, "2026-01-01"),
  item("new-open", false, "2026-01-03"),
  item("old-open", false, "2026-01-02"),
];
const ids = (list: Item[]) => list.map(({ id }) => id);

describe("items", () => {
  it("puts done items below open ones", () => {
    expect(ids(sortItems(items))).toEqual(["old-open", "new-open", "old-done"]);
  });

  it("filters by open and done", () => {
    expect(ids(filterItems(items, "open"))).toEqual(["new-open", "old-open"]);
    expect(ids(filterItems(items, "done"))).toEqual(["old-done"]);
  });

  it("marks only open items past their due date as overdue", () => {
    const today = "2026-12-28";
    expect(isOverdue({ done: false, due_date: "2026-12-27" }, today)).toBe(true);
    expect(isOverdue({ done: false, due_date: "2026-12-28" }, today)).toBe(false);
    expect(isOverdue({ done: true, due_date: "2026-12-27" }, today)).toBe(false);
    expect(isOverdue({ done: false, due_date: null }, today)).toBe(false);
  });

  it("fills the arch only when every item is done", () => {
    expect(filledTeeth(0, 0)).toBe(0);
    expect(filledTeeth(199, 200)).toBe(ARCH_TEETH - 1);
    expect(filledTeeth(200, 200)).toBe(ARCH_TEETH);
  });
});
