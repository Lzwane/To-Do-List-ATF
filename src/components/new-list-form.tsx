import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useListActions } from "@/lib/data";
import { LIST_NAME_MAX } from "@/lib/tasks";

export function NewListForm() {
  const id = useId();
  const navigate = useNavigate();
  const { create } = useListActions();
  const [name, setName] = useState("");
  const [error, setError] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError(true);
      return;
    }
    create.mutate(name, {
      onSuccess: (listId) => {
        setName("");
        void navigate({ to: "/lists/$listId", params: { listId } });
      },
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Label htmlFor={id}>New list</Label>
      <div className="mt-2 flex gap-2">
        <Input
          id={id}
          value={name}
          maxLength={LIST_NAME_MAX}
          placeholder="List name"
          autoComplete="off"
          aria-invalid={error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            setName(event.target.value);
            setError(false);
          }}
        />
        <Button type="submit" disabled={create.isPending}>
          <Plus aria-hidden="true" />
          Create
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-destructive">
          Give the list a name.
        </p>
      )}
    </form>
  );
}
