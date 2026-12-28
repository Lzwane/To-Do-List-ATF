import { createFileRoute, redirect } from "@tanstack/react-router";

import { isSignedIn } from "@/lib/auth";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/")({
  // The session lives in the browser, so the choice is made there.
  ssr: false,
  head: () => pageMeta("Dent-ED AI", "A simple to-do list for dental students."),
  beforeLoad: async () => {
    throw redirect({ to: (await isSignedIn()) ? "/lists" : "/login", replace: true });
  },
});
