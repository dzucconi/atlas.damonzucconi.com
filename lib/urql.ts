import { cacheExchange, createClient, fetchExchange } from "urql";

export const client = createClient({
  url: "https://atlas.auspic.es/graph/a460ff84-66e8-4380-aeab-8c0ff0155ddb",
  exchanges: [cacheExchange, fetchExchange],
  // Next renders route transitions concurrently, keeping the old page visible.
  suspense: typeof window !== "undefined",
  preferGetMethod: false,
});
