import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Arch } from "@/components/arch";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  logIn,
  PASSWORD_MIN,
  signUp,
  validateCredentials,
  type AuthMode,
  type FieldErrors,
} from "@/lib/auth";

const COPY = {
  login: {
    title: "Log in",
    submit: "Log in",
    busy: "Logging in…",
    switchText: "New here?",
    switchLink: "Create an account",
    switchTo: "/signup",
  },
  signup: {
    title: "Create your account",
    submit: "Create account",
    busy: "Creating account…",
    switchText: "Already have an account?",
    switchLink: "Log in",
    switchTo: "/login",
  },
} as const;

export function AuthPage({ mode }: { mode: AuthMode }) {
  const copy = COPY[mode];
  const [sentTo, setSentTo] = useState<string | null>(null);

  return (
    <div className="grid min-h-dvh bg-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <main className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <Brand large className="-ml-1 mb-10" />
          {sentTo ? (
            <div role="status">
              <h1 className="text-3xl font-extrabold tracking-tight">Check your email</h1>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                We sent a link to <strong className="break-all text-foreground">{sentTo}</strong>.
                Open it to finish creating your account.
              </p>
              <Button asChild variant="outline" className="mt-6">
                <Link to="/login">Back to log in</Link>
              </Button>
            </div>
          ) : (
            <>
              <h1 className="text-3xl font-extrabold tracking-tight">{copy.title}</h1>
              <AuthForm mode={mode} onConfirmEmail={setSentTo} />
              <p className="mt-6 text-sm text-muted-foreground">
                {copy.switchText}{" "}
                <Link
                  to={copy.switchTo}
                  className="font-semibold text-primary underline underline-offset-4"
                >
                  {copy.switchLink}
                </Link>
              </p>
            </>
          )}
        </div>
      </main>
      <WelcomePanel />
    </div>
  );
}

function AuthForm({
  mode,
  onConfirmEmail,
}: {
  mode: AuthMode;
  onConfirmEmail: (email: string) => void;
}) {
  const copy = COPY[mode];
  const navigate = useNavigate();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const result = validateCredentials(mode, {
      email: emailRef.current?.value ?? "",
      password: passwordRef.current?.value ?? "",
    });
    if (!result.ok) {
      setErrors(result.errors);
      (result.errors.email ? emailRef : passwordRef).current?.focus();
      return;
    }

    setErrors({});
    setBusy(true);
    try {
      const outcome = await (mode === "login" ? logIn : signUp)(result.data);
      if (outcome.status === "signed-in") await navigate({ to: "/lists", replace: true });
      else if (outcome.status === "confirm-email") onConfirmEmail(result.data.email);
      else setFormError(outcome.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-7 grid gap-5">
      {formError && (
        <p
          role="alert"
          className="rounded-md bg-destructive/10 px-3.5 py-3 text-sm font-medium text-destructive"
        >
          {formError}
        </p>
      )}
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          ref={emailRef}
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          aria-invalid={errors.email !== undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <p id="email-error" className="text-sm font-medium text-destructive">
            {errors.email}
          </p>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          ref={passwordRef}
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          aria-invalid={errors.password !== undefined}
          aria-describedby={errors.password ? "password-error" : "password-hint"}
        />
        {errors.password ? (
          <p id="password-error" className="text-sm font-medium text-destructive">
            {errors.password}
          </p>
        ) : (
          mode === "signup" && (
            <p id="password-hint" className="text-sm text-muted-foreground">
              At least {PASSWORD_MIN} characters.
            </p>
          )
        )}
      </div>
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? copy.busy : copy.submit}
      </Button>
    </form>
  );
}

function WelcomePanel() {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setDone(11), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <aside className="hidden flex-col items-center justify-center gap-12 bg-navy px-12 text-navy-foreground lg:flex">
      <Arch done={done} total={16} className="w-full max-w-md" />
      <div className="max-w-md text-center">
        <h2 className="text-4xl leading-tight font-extrabold tracking-tight">
          Tick it off, fill the arch.
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-navy-muted">
          Clinic prep, revision and placement to-dos in one place, on your phone and your laptop.
        </p>
      </div>
    </aside>
  );
}
