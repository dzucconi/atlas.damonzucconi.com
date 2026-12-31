import { Button, Skeleton } from "@auspices/iris";
import { memo, useCallback, useState } from "react";
import { useClient, useQuery } from "urql";
import { GridPageDocument } from "../../generated/graphql";
import { Thumbnail } from "./Thumbnail";

const tileContext = { suspense: false };
const VISIBILITY_DELAY = 70;

// Ignore Virtuoso's offscreen probes and pages passed during a fast scroll.
// Show cached results immediately while waiting to start a network request.
function useTileVisibility(id: string, page: number, per: number) {
  const client = useClient();
  const [visible, setVisible] = useState(false);
  const observe = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      let timer: number;
      const observer = new IntersectionObserver((entries) => {
        const { isIntersecting } = entries[entries.length - 1];
        window.clearTimeout(timer);
        if (!isIntersecting) {
          setVisible(false);
          return;
        }
        const cached = client.readQuery(
          GridPageDocument,
          { id, page, per },
          { requestPolicy: "cache-only" },
        );
        if (cached?.data) setVisible(true);
        else
          timer = window.setTimeout(() => setVisible(true), VISIBILITY_DELAY);
      });
      observer.observe(node);
      return () => {
        window.clearTimeout(timer);
        observer.disconnect();
      };
    },
    [client, id, page, per],
  );
  return { observe, visible };
}

type GridTileProps = {
  collectionId: string;
  index: number;
  per: number;
};

export const GridTile = memo(function GridTile({
  collectionId,
  index,
  per,
}: GridTileProps) {
  const page = Math.floor(index / per) + 1;
  const { observe, visible } = useTileVisibility(collectionId, page, per);

  // Tiles on the same page share one urql request. Leaving the page removes
  // its last subscriber, cancelling any outstanding fetch.
  const [{ data, error, fetching }, retry] = useQuery({
    query: GridPageDocument,
    variables: { id: collectionId, page, per },
    context: tileContext,
    pause: !visible,
  });
  const content = data?.root.collection.contents[index % per];

  return (
    <div ref={observe} className="grid-tile">
      {content ? (
        <Thumbnail
          collectionId={collectionId}
          contentId={content.id}
          entity={content.entity}
        />
      ) : error && !fetching ? (
        <Button onClick={() => retry()}>Try again</Button>
      ) : (
        <Skeleton className="tile-placeholder" />
      )}
    </div>
  );
});
