import { z } from "zod";

import { supabase } from "./supabase";

export const PASSWORD_MIN = 8;

export type FieldErrors = { email?: string; password?: string };

const email = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(255, "That email address is too long.")
  .pipe(z.email("Enter a valid email address, like name@example.com."));

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

const signupSchema = z.object({
  email,
  password: z
    .string()
    .min(1, "Choose a password.")
    .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
    .max(72, "Use 72 characters or fewer."),
});

export type AuthMode = "login" | "signup";

export function validateCredentials(
  mode: AuthMode,
  input: { email: string; password: string },
): { ok: true; data: { email: string; password: string } } | { ok: false; errors: FieldErrors } {
  const result = (mode === "login" ? loginSchema : signupSchema).safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field === "email" || field === "password") errors[field] ??= issue.message;
  }
  return { ok: false, errors };
}

export const DUPLICATE_ACCOUNT = "An account with this email already exists. Log in instead.";

export function authErrorMessage(error: {
  code?: string | undefined;
  status?: number | undefined;
}) {
  switch (error.code) {
    case "invalid_credentials":
      return "That email and password don't match. Check them and try again.";
    case "email_not_confirmed":
      return "Confirm your email first. Open the link we sent when you signed up.";
    case "user_already_exists":
    case "email_exists":
      return DUPLICATE_ACCOUNT;
    case "weak_password":
      return "That password is too easy to guess. Choose a longer or less common one.";
    case "email_address_invalid":
      return "That email address can't be used. Try another one.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many attempts. Wait a few minutes and try again.";
    default:
      return error.status
        ? "Something went wrong. Try again in a moment."
        : "Can't reach the server. Check your connection and try again.";
  }
}

export type AuthResult =
  | { status: "signed-in" }
  | { status: "confirm-email" }
  | { status: "error"; message: string };

export async function logIn(credentials: { email: string; password: string }): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithPassword(credentials);
  return error ? { status: "error", message: authErrorMessage(error) } : { status: "signed-in" };
}

export async function signUp(credentials: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    ...credentials,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) return { status: "error", message: authErrorMessage(error) };
  if (data.session) return { status: "signed-in" };
  // With email confirmation on, an existing address comes back without identities.
  if (data.user?.identities?.length === 0) return { status: "error", message: DUPLICATE_ACCOUNT };
  return { status: "confirm-email" };
}

export async function signInWithGoogle(): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/lists`,
    },
  });
  return error ? { status: "error", message: authErrorMessage(error) } : { status: "signed-in" };
}

export async function isSignedIn(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return data.session !== null;
}