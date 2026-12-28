import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { Item, ListSummary } from "./database.types";
import { supabase } from "./supabase";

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
      readAll<Item>((from, to) =>
        supabase
          .from("items")
          .select("*")
          .eq("list_id", listId)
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
      const { error } = await supabase
        .from("items")
        .insert({ list_id: listId, text: text.trim(), due_date: dueDate });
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

  // Ticking shows straight away and rolls back if the server refuses it.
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
      queryClient.setQueryData(key, (items) =>
        items?.map((item) => (item.id === id ? { ...item, done } : item)),
      );
    },
    onError: () => toast.error("The change wasn't saved. Try again."),
    onSettled: refresh,
  });

  const restore = useMutation({
    mutationFn: async (items: Item[]) => {
      const { error } = await supabase.from("items").insert(
        items.map(({ id, list_id, text, done, due_date, created_at }) => ({
          id,
          list_id,
          text,
          done,
          due_date,
          created_at,
        })),
      );
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error("The items couldn't be brought back."),
  });

  const remove = useMutation({
    mutationFn: async (items: Item[]) => {
      // Batches keep the request address within the server's length limit.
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

  return { add, edit, toggle, remove };
}
