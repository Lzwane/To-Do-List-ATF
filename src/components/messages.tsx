import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

function Message({ title, text, action }: { title: string; text: string; action: ReactNode }) {
  return (
    <div className="grid min-h-[60dvh] place-items-center px-4 text-center">
      <div className="max-w-sm">
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
        <div className="mt-6">{action}</div>
      </div>
    </div>
  );
}

export function NotFoundMessage() {
  return (
    <Message
      title="We can't find that"
      text="It may have been deleted, or the address is wrong."
      action={
        <Button asChild>
          <Link to="/">Go to your lists</Link>
        </Button>
      }
    />
  );
}

export function ErrorMessage({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <Message
      title="This didn't load"
      text="Check your connection, then try again."
      action={
        <Button
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
      }
    />
  );
}
