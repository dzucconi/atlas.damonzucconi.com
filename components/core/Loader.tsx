import { Progress } from "@auspices/iris";
import Router from "next/router";
import { useEffect, useState } from "react";

export function Loader() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const start = () => setLoading(true);
    const stop = () => setLoading(false);
    Router.events.on("routeChangeStart", start);
    Router.events.on("routeChangeComplete", stop);
    Router.events.on("routeChangeError", stop);
    return () => {
      Router.events.off("routeChangeStart", start);
      Router.events.off("routeChangeComplete", stop);
      Router.events.off("routeChangeError", stop);
    };
  }, []);

  return loading ? (
    <Progress aria-label="Loading page" className="route-progress" />
  ) : null;
}
