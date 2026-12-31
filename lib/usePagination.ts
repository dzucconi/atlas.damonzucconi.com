import { useRouter } from "next/router";
import { useState } from "react";

function positiveInt(value: string | string[] | undefined, fallback: number) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n <= 2147483647 ? n : fallback;
}

// Three rows of 16rem tiles with 1rem gaps. Keep the page size stable on resize.
function gridPageSize() {
  if (typeof window === "undefined") return 12;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const width = document.documentElement.clientWidth / rem;
  const inset = width >= 62 ? 1.5 : width >= 48 ? 0.5 : 0;
  const columns = Math.floor((width - inset + 1) / 17);
  return columns < 3 ? 12 : Math.min(9, columns) * 3;
}

export function usePagination(defaultPer?: number) {
  const { query } = useRouter();
  const [per] = useState(gridPageSize);
  return {
    page: positiveInt(query.page, 1),
    per: positiveInt(query.per, defaultPer ?? per),
  };
}
