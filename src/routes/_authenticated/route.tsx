import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { supabase } from "@/lib/supabase";

// Sends signed-out visitors to the login page. The data itself is protected by
// the database's row level security, not by this redirect.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/login", replace: true });
    return { userEmail: data.session.user.email ?? "" };
  },
  component: Outlet,
});
