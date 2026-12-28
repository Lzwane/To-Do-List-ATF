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
  signInWithGoogle,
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
  const [googleBusy, setGoogleBusy] = useState(false);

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

  async function handleGoogleLogin() {
    setFormError(null);
    setGoogleBusy(true);
    const outcome = await signInWithGoogle();
    if (outcome.status === "error") {
      setFormError(outcome.message);
      setGoogleBusy(false);
    }
  }

  return (
    <div className="mt-7 grid gap-5">
      <form noValidate onSubmit={handleSubmit} className="grid gap-5">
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
        <Button type="submit" size="lg" disabled={busy || googleBusy}>
          {busy ? copy.busy : copy.submit}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">Or</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full gap-2"
        disabled={busy || googleBusy}
        onClick={handleGoogleLogin}
      >
        <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        {googleBusy ? "Redirecting…" : "Continue with Google"}
      </Button>
    </div>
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
