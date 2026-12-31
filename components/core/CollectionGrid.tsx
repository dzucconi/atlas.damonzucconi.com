import { Stack } from "@auspices/iris";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import {
  VirtuosoGrid,
  type GridStateSnapshot,
  type VirtuosoGridHandle,
} from "react-virtuoso";
import { useQuery } from "urql";
import { CollectionDocument } from "../../generated/graphql";
import { gridPageSize, usePagination } from "../../lib/usePagination";
import { CollectionHeader } from "./CollectionHeader";
import { GridTile } from "./GridTile";
import { Loading } from "./Loading";

export function CollectionGrid({ home = false }: { home?: boolean }) {
  const { query, isReady, asPath } = useRouter();
  const id = home ? "atlas" : String(query.collectionId);
  const [{ error, data }] = useQuery({
    query: CollectionDocument,
    variables: { id },
    pause: !isReady,
  });

  if (error || !data) return <Loading failed={!!error} />;

  const { collection } = data.root;
  const total = collection.counts.contents;
  return (
    <Stack className="collection">
      <CollectionHeader collection={collection} />
      {total > 0 && <VirtualGrid key={asPath} id={id} total={total} />}
    </Stack>
  );
}

// Keep recent Back/Forward positions without retaining any tile DOM.
const gridSnapshots = new Map<string, GridStateSnapshot>();
const MAX_SNAPSHOTS = 50;

function VirtualGrid({ id, total }: { id: string; total: number }) {
  const { query, asPath } = useRouter();
  const [per] = useState(gridPageSize);
  // Capture the Pages Router history key before navigating away. A fresh
  // visit to the same URL should still start at the requested item.
  const [entry] = useState<string>(() => window.history.state?.key ?? asPath);
  const [restore] = useState(() => gridSnapshots.get(entry) ?? null);

  // Older links address a page. Detail views return to an exact item.
  const legacy = usePagination(per < 9 ? 12 : per);
  const index = Number(query.index);
  const start =
    Number.isSafeInteger(index) && index >= 0
      ? index
      : (legacy.page - 1) * legacy.per;

  const grid = useRef<VirtuosoGridHandle>(null);
  const firstVisible = useRef(0);

  // The same pixel offset can be thousands of items away after a column change.
  useEffect(() => {
    let width = window.innerWidth;
    let timer: number;
    let anchor: number | undefined;
    const resize = () => {
      if (width === window.innerWidth) return;
      width = window.innerWidth;
      anchor ??= firstVisible.current;
      window.clearTimeout(timer);
      // Let Virtuoso measure the new viewport and tile dimensions first.
      timer = window.setTimeout(() => {
        if (anchor) grid.current?.scrollToIndex(anchor);
        anchor = undefined;
      }, 60);
    };
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <VirtuosoGrid
      ref={grid}
      useWindowScroll
      totalCount={total}
      initialTopMostItemIndex={restore ? 0 : Math.min(start, total - 1)}
      restoreStateFrom={restore}
      stateChanged={(snapshot) => {
        gridSnapshots.delete(entry);
        gridSnapshots.set(entry, snapshot);
        if (gridSnapshots.size > MAX_SNAPSHOTS) {
          const oldest = gridSnapshots.keys().next().value;
          if (oldest !== undefined) gridSnapshots.delete(oldest);
        }
      }}
      rangeChanged={({ startIndex }) => {
        firstVisible.current = startIndex;
      }}
      listClassName="thumbnails"
      itemClassName="grid-item"
      itemContent={(index) => (
        <GridTile collectionId={id} index={index} per={per} />
      )}
    />
  );
}
