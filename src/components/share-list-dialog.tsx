import { Share2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export function ShareListDialog({ listId, listName }: { listId: string; listName: string }) {
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState<"view" | "edit">("edit");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleShare = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus(null);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from as any)("list_shares").upsert(
      {
        list_id: listId,
        shared_with_email: email.trim().toLowerCase(),
        permission,
      },
      { onConflict: "list_id,shared_with_email" },
    );

    setLoading(false);
    if (error) {
      setStatus(`Error: ${error.message}`);
    } else {
      setStatus(`Shared "${listName}" with ${email.trim().toLowerCase()}.`);
      setEmail("");
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="bg-navy-foreground/15 text-navy-foreground hover:bg-navy-foreground/25 hover:text-navy-foreground focus-visible:ring-navy-foreground"
        >
          <Share2 aria-hidden="true" className="size-4" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share “{listName}”</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleShare} className="space-y-4">
          <Input
            type="email"
            placeholder="colleague@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <select
            value={permission}
            onChange={(e) => setPermission(e.target.value as "view" | "edit")}
            className="w-full rounded-md border bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="edit">Can edit items</option>
            <option value="view">Can view only</option>
          </select>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Sharing..." : "Send Invite"}
          </Button>
          {status && <p className="text-sm text-zinc-600 dark:text-zinc-300">{status}</p>}
        </form>
      </DialogContent>
    </Dialog>
  );
}
