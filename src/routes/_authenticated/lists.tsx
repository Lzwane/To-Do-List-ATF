import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate, useParams } from "@tanstack/react-router";
import { LogOut } from "lucide-react";

import { Brand } from "@/components/brand";
import { ErrorMessage, NotFoundMessage } from "@/components/messages";
import { NewListForm } from "@/components/new-list-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { listsQuery } from "@/lib/data";
import { pageMeta } from "@/lib/page-meta";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/lists")({
  head: () => pageMeta("Your lists | Dent-ED AI", "Your to-do lists and what is still open."),
  loader: ({ context }) => context.queryClient.ensureQueryData(listsQuery),
  component: ListsLayout,
  errorComponent: ErrorMessage,
  notFoundComponent: NotFoundMessage,
});

function ListsLayout() {
  const { data: lists } = useSuspenseQuery(listsQuery);
  const { listId } = useParams({ strict: false });

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar />
      <div className="mx-auto grid w-full max-w-6xl flex-1 content-start gap-8 px-4 py-6 sm:px-6 md:grid-cols-[17rem_minmax(0,1fr)] md:py-8">
        {/* On a phone the lists and an open list are separate screens. */}
        <aside className={cn("min-w-0", listId && "hidden md:block")}>
          <NewListForm />
          {lists.length > 0 && (
            <nav aria-label="Your lists" className="mt-7">
              <h2 className="text-sm font-bold">Your lists</h2>
              <ul className="mt-2 -mx-3 grid gap-0.5">
                {lists.map((list) => (
                  <li key={list.id}>
                    <Link
                      to="/lists/$listId"
                      params={{ listId: list.id }}
                      className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md px-3 py-2 outline-ring hover:bg-accent focus-visible:outline-2"
                      activeProps={{ className: "bg-accent font-semibold" }}
                    >
                      <span className="truncate">{list.name}</span>
                      <span className="text-sm font-normal text-muted-foreground tabular-nums">
                        {list.open_count} open
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function TopBar() {
  const { userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function handleLogOut() {
    await queryClient.cancelQueries();
    await supabase.auth.signOut({ scope: "local" });
    await navigate({ to: "/login", replace: true });
    queryClient.clear();
  }

  return (
    <div className="border-b bg-card">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 sm:px-6">
        <Link to="/lists" aria-label="Dent-ED AI, all lists" className="justify-self-start">
          <Brand />
        </Link>
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="hidden max-w-64 truncate text-sm text-muted-foreground sm:block">
            {userEmail}
          </span>
          <ThemeToggle />
          <Button variant="outline" onClick={() => void handleLogOut()}>
            <LogOut aria-hidden="true" />
            Log out
          </Button>
        </div>
      </div>
    </div>
  );
}
