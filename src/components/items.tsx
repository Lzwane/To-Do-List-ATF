import { CalendarDays, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useId, useRef, useState, type DragEvent, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useItemActions } from "@/lib/data";
import type { Item } from "@/lib/database.types";
import { formatDueDate, isOverdue, ITEM_TEXT_MAX } from "@/lib/tasks";
import { cn } from "@/lib/utils";

export function AddItemForm({ listId }: { listId: string }) {
  const id = useId();
  const textRef = useRef<HTMLInputElement>(null);
  const { add } = useItemActions(listId);
  const [text, setText] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (add.isPending) return;
    if (!text.trim()) {
      setError(true);
      textRef.current?.focus();
      return;
    }
    add.mutate(
      { text, dueDate: dueDate || null },
      {
        onSuccess: () => {
          setText("");
          setDueDate("");
          textRef.current?.focus();
        },
      },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto]"
    >
      <div className="col-span-2 grid gap-2 sm:col-span-1">
        <Label htmlFor={`${id}-text`}>New item</Label>
        <Input
          ref={textRef}
          id={`${id}-text`}
          value={text}
          maxLength={ITEM_TEXT_MAX}
          placeholder="What needs doing?"
          autoComplete="off"
          aria-invalid={error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            setText(event.target.value);
            setError(false);
          }}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-due`}>Due (optional)</Label>
        <Input
          id={`${id}-due`}
          type="date"
          max="9999-12-31"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
        />
      </div>
      <Button type="submit">
        <Plus aria-hidden="true" />
        Add item
      </Button>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="col-span-full text-sm font-medium text-destructive"
        >
          Write the item first.
        </p>
      )}
    </form>
  );
}

export function ItemRow({ item, today }: { item: Item; today: string }) {
  const id = useId();
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const { toggle, reorder, remove } = useItemActions(item.list_id);
  const [isEditing, setIsEditing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const overdue = isOverdue(item, today);

  function handleDragStart(event: DragEvent<HTMLLIElement>) {
    setIsDragging(true);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.id);
  }

  function handleDragOver(event: DragEvent<HTMLLIElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (!isDragOver) setIsDragOver(true);
  }

  function handleDragLeave() {
    setIsDragOver(false);
  }

  function handleDrop(event: DragEvent<HTMLLIElement>) {
    event.preventDefault();
    setIsDragOver(false);
    const activeId = event.dataTransfer.getData("text/plain");
    if (activeId && activeId !== item.id) {
      reorder.mutate({ activeId, overId: item.id });
    }
  }

  function handleDragEnd() {
    setIsDragging(false);
    setIsDragOver(false);
  }

  if (isEditing) {
    return (
      <li className="px-4 py-4 sm:px-6">
        <EditItemForm
          item={item}
          onClose={() => {
            setIsEditing(false);
            requestAnimationFrame(() => editButtonRef.current?.focus());
          }}
        />
      </li>
    );
  }

  return (
    <li
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
      className={cn(
        "grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-start gap-x-2 px-4 py-2.5 transition-colors sm:px-6",
        isDragging && "opacity-50",
        isDragOver && "border-t-2 border-primary bg-muted/40",
      )}
    >
      <span
        aria-hidden="true"
        title="Drag to reorder"
        className="grid size-10 cursor-grab place-items-center text-muted-foreground hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical className="size-4" />
      </span>
      <span className="grid size-10 place-items-center">
        <Checkbox
          id={id}
          checked={item.done}
          onCheckedChange={(checked) => toggle.mutate({ id: item.id, done: checked === true })}
        />
      </span>
      <div className="py-2">
        <label
          htmlFor={id}
          className={cn(
            "cursor-pointer leading-6 wrap-anywhere",
            item.done && "text-muted-foreground line-through",
          )}
        >
          {item.text}
        </label>
        {item.due_date && (
          <p
            className={cn(
              "mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground",
              overdue && "font-semibold text-destructive",
            )}
          >
            <CalendarDays aria-hidden="true" className="size-3.5" />
            {overdue ? "Overdue: " : "Due: "}
            {formatDueDate(item.due_date, today)}
          </p>
        )}
      </div>
      <div className="flex">
        <Button
          ref={editButtonRef}
          variant="ghost"
          size="icon"
          aria-label={`Edit ${item.text}`}
          onClick={() => setIsEditing(true)}
        >
          <Pencil aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete ${item.text}`}
          disabled={remove.isPending}
          onClick={() => remove.mutate([item])}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}

function EditItemForm({ item, onClose }: { item: Item; onClose: () => void }) {
  const id = useId();
  const { edit } = useItemActions(item.list_id);
  const [text, setText] = useState(item.text);
  const [dueDate, setDueDate] = useState(item.due_date ?? "");
  const [error, setError] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) {
      setError(true);
      return;
    }
    edit.mutate({ id: item.id, text, dueDate: dueDate || null }, { onSuccess: onClose });
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]"
    >
      <div className="grid gap-2">
        <Label htmlFor={`${id}-text`}>Edit item</Label>
        <Input
          id={`${id}-text`}
          autoFocus
          value={text}
          maxLength={ITEM_TEXT_MAX}
          autoComplete="off"
          aria-invalid={error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            setText(event.target.value);
            setError(false);
          }}
        />
        {error && (
          <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
            An item can't be empty.
          </p>
        )}
      </div>
      <div className="grid content-start gap-2">
        <Label htmlFor={`${id}-due`}>Due (optional)</Label>
        <Input
          id={`${id}-due`}
          type="date"
          max="9999-12-31"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
        />
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" disabled={edit.isPending}>
          Save
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
