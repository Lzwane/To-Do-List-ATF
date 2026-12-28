import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";

import { LoadingScreen } from "./components/brand";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request, so cached data never leaks between visitors.
  const queryClient = new QueryClient();

  return createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    defaultPendingComponent: LoadingScreen,
  });
};
