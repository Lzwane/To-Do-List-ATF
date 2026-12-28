import { createFileRoute, redirect } from "@tanstack/react-router";

import { AuthPage } from "@/components/auth-page";
import { isSignedIn } from "@/lib/auth";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => pageMeta("Log in | Dent-ED AI", "Log in to see your to-do lists."),
  beforeLoad: async () => {
    if (await isSignedIn()) throw redirect({ to: "/lists", replace: true });
  },
  component: LoginPage,
});

function LoginPage() {
  return <AuthPage mode="login" />;
}
