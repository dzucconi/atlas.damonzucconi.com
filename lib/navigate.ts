import Router from "next/router";
import type { MouseEvent } from "react";

// Iris links render native anchors. Keep modified clicks and external URLs native.
export function navigate(event: MouseEvent<HTMLAnchorElement>) {
  const link = event.currentTarget;
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.target ||
    link.origin !== location.origin
  )
    return;

  event.preventDefault();
  void Router.push(link.pathname + link.search + link.hash);
}
