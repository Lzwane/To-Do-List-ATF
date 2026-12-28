import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { Item, ListSummary } from "./database.types";
import { supabase } from "./supabase";

type ItemWithPosition = Item & { position?: number };

const PAGE_SIZE = 500;

/** Reads every page of a query, because the API caps the rows in one response. */
async function readAll<Row>(
  readPage: (from: number, to: number) => PromiseLike<{ data: Row[] | null; error: unknown }>,
): Promise<Row[]> {
  const rows: Row[] = [];
  for (;;) {
    const { data, error } = await readPage(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw error;
    if (!data || data.length === 0) return rows;
    rows.push(...data);
    if (data.length < PAGE_SIZE) return rows;
  }
}

export const listsQuery = queryOptions({
  queryKey: ["lists"],
  queryFn: () =>
    readAll<ListSummary>((from, to) =>
      supabase
        .from("list_summaries")
        .select("id, name, created_at, open_count, total_count")
        .order("created_at")
        .order("id")
        .range(from, to),
    ),
});

export const itemsQuery = (listId: string) =>
  queryOptions({
    queryKey: ["items", listId],
    queryFn: () =>
      readAll<ItemWithPosition>((from, to) =>
        supabase
          .from("items")
          .select("*")
          .eq("list_id", listId)
          .order("position", { ascending: true })
          .order("created_at")
          .order("id")
          .range(from, to),
      ),
  });

export function useListActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: listsQuery.queryKey });

  const create = useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase
        .from("lists")
        .insert({ name: name.trim() })
        .select("id")
        .single();
      if (error) throw error;
      return data.id;
    },
    onSuccess: refresh,
    onError: () => toast.error("The list wasn't created. Try again."),
  });

  const rename = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase
        .from("lists")
        .update({ name: name.trim() })
        .eq("id", id)
        .select("id")
        .single();
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("The list wasn't renamed. Try again."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("lists").delete().eq("id", id);
      if (error) throw error;
    },
    onError: () => toast.error("The list wasn't deleted. Try again."),
  });

  return { create, rename, remove, refresh };
}

type ItemInput = { text: string; dueDate: string | null };

export function useItemActions(listId: string) {
  const queryClient = useQueryClient();
  const key = itemsQuery(listId).queryKey;
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: key }),
      queryClient.invalidateQueries({ queryKey: listsQuery.queryKey }),
    ]);

  const add = useMutation({
    mutationFn: async ({ text, dueDate }: ItemInput) => {
      const existing = queryClient.getQueryData<ItemWithPosition[]>(key) ?? [];
      const nextPosition =
        existing.length > 0 ? Math.max(...existing.map((i) => i.position ?? 0)) + 1 : 0;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.from("items") as any).insert({
        list_id: listId,
        text: text.trim(),
        due_date: dueDate,
        position: nextPosition,
      });
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("The item wasn't added. Try again."),
  });

  const edit = useMutation({
    mutationFn: async ({ id, text, dueDate }: ItemInput & { id: string }) => {
      const { error } = await supabase
        .from("items")
        .update({ text: text.trim(), due_date: dueDate })
        .eq("id", id)
        .select("id")
        .single();
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("The change wasn't saved. Try again."),
  });

  const toggle = useMutation({
    mutationFn: async ({ id, done }: { id: string; done: boolean }) => {
      const { error } = await supabase
        .from("items")
        .update({ done })
        .eq("id", id)
        .select("id")
        .single();
      if (error) throw error;
    },
    onMutate: async ({ id, done }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<ItemWithPosition[]>(key);
      queryClient.setQueryData<ItemWithPosition[]>(key, (items) =>
        items?.map((item) => (item.id === id ? { ...item, done } : item)),
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.error("The change wasn't saved. Try again.");
    },
    onSettled: refresh,
  });

  const reorder = useMutation({
    mutationFn: async ({ activeId, overId }: { activeId: string; overId: string }) => {
      const current = queryClient.getQueryData<ItemWithPosition[]>(key) ?? [];
      const updates = current.map((item, index) =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase.from("items") as any).update({ position: index }).eq("id", item.id),
      );
      const results = await Promise.all(updates);
      const firstError = results.find((r) => r.error)?.error;
      if (firstError) throw firstError;
      return { activeId, overId };
    },
    onMutate: async ({ activeId, overId }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<ItemWithPosition[]>(key);
      if (!previous) return { previous };

      const fromIndex = previous.findIndex((i) => i.id === activeId);
      const toIndex = previous.findIndex((i) => i.id === overId);
      if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
        return { previous };
      }

      const next = [...previous];
      const [moved] = next.splice(fromIndex, 1);
      if (!moved) return { previous };
      next.splice(toIndex, 0, moved);
      const reindexed = next.map((item, index) => ({ ...item, position: index }));
      queryClient.setQueryData<ItemWithPosition[]>(key, reindexed);

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.error("The new order wasn't saved. Try again.");
    },
    onSettled: refresh,
  });

  const restore = useMutation({
    mutationFn: async (items: ItemWithPosition[]) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase.from("items") as any).insert(
        items.map(({ id, list_id, text, done, due_date, created_at, position }) => ({
          id,
          list_id,
          text,
          done,
          due_date,
          created_at,
          position: position ?? 0,
        })),
      );
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("The items couldn't be brought back."),
  });

  const remove = useMutation({
    mutationFn: async (items: ItemWithPosition[]) => {
      for (let start = 0; start < items.length; start += 100) {
        const ids = items.slice(start, start + 100).map((item) => item.id);
        const { error } = await supabase.from("items").delete().in("id", ids);
        if (error) throw error;
      }
    },
    onSuccess: (_result, items) => {
      toast(items.length === 1 ? "Item deleted" : `${items.length} items deleted`, {
        action: { label: "Undo", onClick: () => restore.mutate(items) },
      });
    },
    onError: () => toast.error("The delete didn't finish. Try again."),
    onSettled: refresh,
  });

  return { add, edit, toggle, reorder, remove };
}
