import { useNavigate } from "@tanstack/react-router";
import { Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Arch } from "@/components/arch";
import { ShareListDialog } from "@/components/share-list-dialog";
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
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 gap-y-3 sm:gap-x-6">
        <h1 className="col-span-2 text-2xl leading-tight font-extrabold tracking-tight wrap-anywhere sm:col-span-1 sm:self-end sm:text-4xl">
          {list.name}
        </h1>
        <div className="-ml-3 flex flex-wrap items-center gap-1 sm:self-start">
          <ShareListDialog listId={list.id} listName={list.name} />
          <RenameList key={list.name} list={list} />
          <DeleteList list={list} total={total} />
        </div>
        <div className="relative w-28 sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:w-52 sm:self-center">
          <Arch done={total - open} total={total} />
          <p className="absolute inset-x-0 bottom-0 text-center">
            <span className="block font-display text-2xl leading-none font-extrabold tabular-nums sm:text-4xl">
              {open}
            </span>
            <span className="text-xs text-navy-muted sm:text-sm">open</span>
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
