import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import "@/styles/fonts.css";
import "@/lib/chessHistoryCache";
import { AppProps } from "next/app";
import { onCacheRefreshed } from "@/lib/chessComHistory";
import Layout from "@/sections/layout";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    // staleTime bewusst nicht global: lokale IDB-Queries (Training, Mistakes) sollen beim Mount frisch lesen
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

// Hintergrund-Aktualisierung des Caches fertig -> aktive Queries neu aus dem Cache lesen
if (typeof window !== "undefined") {
  onCacheRefreshed(() =>
    queryClient.invalidateQueries({
      predicate: (q) => String(q.queryKey[0]).startsWith("CC"),
    })
  );
}

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </QueryClientProvider>
  );
}
