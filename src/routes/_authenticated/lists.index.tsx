import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { Arch } from "@/components/arch";
import { Button } from "@/components/ui/button";
import { listsQuery, useListActions } from "@/lib/data";

const STARTER_LISTS = ["Clinic prep", "Revision", "Placement"];

export const Route = createFileRoute("/_authenticated/lists/")({
  component: ListsHome,
});

function ListsHome() {
  const { data: lists } = useSuspenseQuery(listsQuery);
  return lists.length === 0 ? <FirstList /> : <Overview />;
}

function FirstList() {
  const navigate = useNavigate();
  const { create } = useListActions();
  return (
    <section className="rounded-xl bg-navy px-6 py-12 text-center text-navy-foreground sm:py-16">
      <Arch done={0} total={0} className="mx-auto w-56" />
      <h1 className="mt-8 text-3xl font-extrabold tracking-tight">Start your first list</h1>
      <p className="mx-auto mt-3 max-w-sm leading-relaxed text-navy-muted">
        Name your own under New list, or pick one of these.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {STARTER_LISTS.map((name) => (
          <Button
            key={name}
            variant="secondary"
            disabled={create.isPending}
            onClick={() =>
              create.mutate(name, {
                onSuccess: (listId) => void navigate({ to: "/lists/$listId", params: { listId } }),
              })
            }
          >
            <Plus aria-hidden="true" />
            {name}
          </Button>
        ))}
      </div>
    </section>
  );
}

function Overview() {
  const { data: lists } = useSuspenseQuery(listsQuery);
  const total = lists.reduce((sum, list) => sum + list.total_count, 0);
  const open = lists.reduce((sum, list) => sum + list.open_count, 0);
  const summary =
    total === 0
      ? "Your lists are empty. Open one and add an item."
      : open === 0
        ? "Everything is ticked off."
        : `${open} open ${open === 1 ? "item" : "items"} across your lists. Open one to carry on.`;

  return (
    <section className="hidden rounded-xl bg-navy px-6 py-16 text-center text-navy-foreground md:block">
      <Arch done={total - open} total={total} className="mx-auto w-72" />
      <h1 className="mt-8 text-3xl font-extrabold tracking-tight">Pick a list</h1>
      <p className="mx-auto mt-3 max-w-sm leading-relaxed text-navy-muted">{summary}</p>
    </section>
  );
}
