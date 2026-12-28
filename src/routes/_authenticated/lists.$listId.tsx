import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { AddItemForm, ItemRow } from "@/components/items";
import { ListHeader } from "@/components/list-header";
import { ErrorMessage, NotFoundMessage } from "@/components/messages";
import { Button } from "@/components/ui/button";
import { itemsQuery, listsQuery, useItemActions } from "@/lib/data";
import { pageMeta } from "@/lib/page-meta";
import { filterItems, sortItems, toDateString, type ItemFilter } from "@/lib/tasks";

const FILTERS: { value: ItemFilter; label: string; empty: string }[] = [
  { value: "all", label: "All", empty: "Nothing here yet. Add your first item above." },
  { value: "open", label: "Open", empty: "No open items. Nicely done." },
  { value: "done", label: "Done", empty: "Nothing ticked off yet." },
];

export const Route = createFileRoute("/_authenticated/lists/$listId")({
  validateSearch: (search: Record<string, unknown>): { show?: "open" | "done" } => {
    const show = search["show"];
    return show === "open" || show === "done" ? { show } : {};
  },
  loader: async ({ context, params }) => {
    // Only the user's own lists are ever returned, so another user's list is simply not found.
    const findList = async (fresh: boolean) =>
      (
        await (fresh
          ? context.queryClient.fetchQuery(listsQuery)
          : context.queryClient.ensureQueryData(listsQuery))
      ).find((list) => list.id === params.listId);
    const list = (await findList(false)) ?? (await findList(true));
    if (!list) throw notFound();
    await context.queryClient.ensureQueryData(itemsQuery(params.listId));
    return { name: list.name };
  },
  head: ({ loaderData }) =>
    pageMeta(`${loaderData?.name ?? "List"} | Dent-ED AI`, "Items on this to-do list."),
  component: ListPage,
  errorComponent: ErrorMessage,
  notFoundComponent: NotFoundMessage,
});

function ListPage() {
  const { listId } = Route.useParams();
  const filter: ItemFilter = Route.useSearch().show ?? "all";
  const { data: lists } = useSuspenseQuery(listsQuery);
  const { data: items } = useSuspenseQuery(itemsQuery(listId));
  const { remove } = useItemActions(listId);
  const list = lists.find((candidate) => candidate.id === listId);
  if (!list) return null;

  const today = toDateString(new Date());
  const doneItems = filterItems(items, "done");
  const visible = sortItems(filterItems(items, filter));

  return (
    <div className="grid gap-5">
      <Link
        to="/lists"
        className="inline-flex min-h-10 items-center gap-2 justify-self-start text-sm font-semibold text-primary md:hidden"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All lists
      </Link>
      <ListHeader list={list} open={items.length - doneItems.length} total={items.length} />
      <div className="rounded-xl border bg-card">
        <div className="border-b px-4 py-5 sm:px-6">
          <AddItemForm key={listId} listId={listId} />
        </div>
        {items.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 sm:px-6">
            <nav aria-label="Filter items" className="-ml-3 flex">
              {FILTERS.map(({ value, label }) => (
                <Link
                  key={value}
                  to="/lists/$listId"
                  params={{ listId }}
                  search={value === "all" ? {} : { show: value }}
                  replace
                  aria-current={filter === value ? "page" : undefined}
                  className="rounded-md px-3 py-2 text-sm text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2 aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
                >
                  {label}
                </Link>
              ))}
            </nav>
            {doneItems.length > 0 && (
              <Button
                variant="ghost"
                className="-mr-3"
                disabled={remove.isPending}
                onClick={() => remove.mutate(doneItems)}
              >
                Clear done
              </Button>
            )}
          </div>
        )}
        {visible.length > 0 ? (
          <ul aria-label="Items" className="divide-y">
            {visible.map((item) => (
              <ItemRow key={item.id} item={item} today={today} />
            ))}
          </ul>
        ) : (
          <p className="px-6 py-14 text-center text-muted-foreground">
            {FILTERS.find(({ value }) => value === filter)?.empty}
          </p>
        )}
      </div>
    </div>
  );
}
