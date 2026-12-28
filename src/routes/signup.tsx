import { createFileRoute, redirect } from "@tanstack/react-router";

import { AuthPage } from "@/components/auth-page";
import { isSignedIn } from "@/lib/auth";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/signup")({
  ssr: false,
  head: () =>
    pageMeta(
      "Create your account | Dent-ED AI",
      "Create a Dent-ED AI account and start your first to-do list.",
    ),
  beforeLoad: async () => {
    if (await isSignedIn()) throw redirect({ to: "/lists", replace: true });
  },
  component: SignupPage,
});

function SignupPage() {
  return <AuthPage mode="signup" />;
}
