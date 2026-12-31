import "@auspices/iris/styles.css";
import "../styles.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { Suspense, useSyncExternalStore } from "react";
import { Loading } from "../components/core/Loading";
import { Provider } from "urql";
import { Loader } from "../components/core/Loader";
import { client } from "../lib/urql";

const subscribe = () => () => {};

export default function App({ Component, pageProps, router }: AppProps) {
  // Hydrate the same loading cell rendered by static pages before starting queries.
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <Provider value={client}>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, viewport-fit=cover"
        />
      </Head>
      <Loader />
      <main>
        <Suspense fallback={<Loading />}>
          {hydrated || router.pathname === "/_error" ? (
            <Component {...pageProps} />
          ) : (
            <Loading />
          )}
        </Suspense>
      </main>
    </Provider>
  );
}
