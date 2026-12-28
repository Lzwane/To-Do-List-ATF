import { describe, expect, it, vi } from "vitest";

import { authErrorMessage, DUPLICATE_ACCOUNT, validateCredentials } from "@/lib/auth";

vi.mock("@/lib/supabase", () => ({ supabase: {} }));

describe("login and sign-up errors", () => {
  it("names each empty field", () => {
    for (const mode of ["login", "signup"] as const) {
      const result = validateCredentials(mode, { email: " ", password: "" });
      expect(result).toMatchObject({
        ok: false,
        errors: { email: expect.any(String), password: expect.any(String) },
      });
    }
  });

  it("rejects a short password at sign-up only", () => {
    const input = { email: "sam@example.com", password: "short" };
    expect(validateCredentials("signup", input).ok).toBe(false);
    expect(validateCredentials("login", input).ok).toBe(true);
  });

  it("explains wrong credentials and duplicate accounts", () => {
    expect(authErrorMessage({ code: "invalid_credentials", status: 400 })).toMatch(/don't match/);
    expect(authErrorMessage({ code: "user_already_exists", status: 422 })).toBe(DUPLICATE_ACCOUNT);
  });
});
