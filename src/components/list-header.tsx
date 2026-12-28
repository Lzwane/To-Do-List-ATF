import { useNavigate } from "@tanstack/react-router";
import { Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Arch } from "@/components/arch";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useListActions } from "@/lib/data";
import type { ListSummary } from "@/lib/database.types";
import { LIST_NAME_MAX } from "@/lib/tasks";

const ON_NAVY =
  "text-navy-foreground hover:bg-navy-foreground/15 hover:text-navy-foreground focus-visible:ring-navy-foreground";

export function ListHeader({
  list,
  open,
  total,
}: {
  list: ListSummary;
  open: number;
  total: number;
}) {
  return (
    <header className="rounded-xl bg-navy px-5 py-6 text-navy-foreground sm:px-8">
      <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight wrap-anywhere sm:text-4xl">
            {list.name}
          </h1>
          <div className="mt-4 -ml-3 flex flex-wrap gap-1">
            <RenameList key={list.name} list={list} />
            <DeleteList list={list} total={total} />
          </div>
        </div>
        <div className="relative mx-auto w-52">
          <Arch done={total - open} total={total} />
          <p className="absolute inset-x-0 bottom-0 text-center">
            <span className="block font-display text-4xl leading-none font-extrabold tabular-nums">
              {open}
            </span>
            <span className="text-sm text-navy-muted">open</span>
          </p>
        </div>
      </div>
    </header>
  );
}

function RenameList({ list }: { list: ListSummary }) {
  const { rename } = useListActions();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(list.name);
  const [error, setError] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError(true);
      return;
    }
    rename.mutate({ id: list.id, name }, { onSuccess: () => setIsOpen(false) });
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(next) => {
        setIsOpen(next);
        setName(list.name);
        setError(false);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" className={ON_NAVY}>
          <Pencil aria-hidden="true" />
          Rename
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Rename list</DialogTitle>
            <DialogDescription className="sr-only">
              Enter a new name for this list.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="rename-list">List name</Label>
            <Input
              id="rename-list"
              value={name}
              maxLength={LIST_NAME_MAX}
              autoComplete="off"
              aria-invalid={error}
              aria-describedby={error ? "rename-list-error" : undefined}
              onChange={(event) => {
                setName(event.target.value);
                setError(false);
              }}
            />
            {error && (
              <p
                id="rename-list-error"
                role="alert"
                className="text-sm font-medium text-destructive"
              >
                Give the list a name.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={rename.isPending}>
              Save name
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteList({ list, total }: { list: ListSummary; total: number }) {
  const navigate = useNavigate();
  const { remove, refresh } = useListActions();
  const contents =
    total === 0
      ? "This list is empty."
      : total === 1
        ? "Its 1 item goes too."
        : `Its ${total} items go too.`;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className={ON_NAVY}>
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="wrap-anywhere">Delete “{list.name}”?</AlertDialogTitle>
          <AlertDialogDescription>{contents} You can't undo this.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep list</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() =>
              remove.mutate(list.id, {
                onSuccess: async () => {
                  await navigate({ to: "/lists", replace: true });
                  await refresh();
                },
              })
            }
          >
            Delete list
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
