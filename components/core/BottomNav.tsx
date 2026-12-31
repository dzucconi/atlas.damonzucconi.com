import { Pagination, type PaginationProps } from "./Pagination";

export function BottomNav(props: PaginationProps) {
  if (props.total <= props.per) return null;

  return (
    <div className="bottom-nav">
      <Pagination {...props} />
    </div>
  );
}
