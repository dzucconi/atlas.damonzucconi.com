import { Button, ButtonLink, Joined } from "@auspices/iris";
import { navigate } from "../../lib/navigate";

export type PaginationProps = {
  page: number;
  per: number;
  total: number;
  href: string;
};

// Keep Atlas’s first/last shortcuts and collapse surrounding pages on phones.
export function Pagination({ page, per, total, href }: PaginationProps) {
  const last = Math.ceil(total / per);
  if (last <= 1) return null;

  function control(
    target: number,
    label: string,
    text: string,
    numbered = false,
  ) {
    const current = numbered && target === page;
    const props = {
      "aria-label": label,
      className: numbered ? "page-number" : undefined,
      children: text,
    };
    return target < 1 || target > last || target === page ? (
      <Button
        key={label}
        {...props}
        disabled
        aria-current={current ? "page" : undefined}
      />
    ) : (
      <ButtonLink
        key={label}
        {...props}
        onClick={navigate}
        href={`${href}?page=${target}&per=${per}`}
      />
    );
  }

  const firstVisible = Math.max(1, Math.min(page, last) - 3);
  const lastVisible = Math.min(last, page + 3);
  return (
    <nav aria-label="Pagination">
      <Joined className="pagination">
        {control(1, "First page", "A")}
        {control(page - 1, "Previous page", "←")}
        {Array.from({ length: lastVisible - firstVisible + 1 }, (_, i) => {
          const n = firstVisible + i;
          return control(n, `Page ${n} of ${last}`, String(n), true);
        })}
        {control(page + 1, "Next page", "→")}
        {control(last, "Last page", "Ω")}
      </Joined>
    </nav>
  );
}
