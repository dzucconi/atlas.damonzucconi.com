import { useEffect, useState } from "react";
import { useClient } from "urql";
import { CollectionContentDocument } from "../generated/graphql";
import { renditionSource } from "./rendition";

export function usePreloadNeighbor(collectionId: string, id?: number) {
  const client = useClient();
  const [decoded, setDecoded] = useState<string>();

  useEffect(() => {
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (id == null || connection?.saveData) return;

    // Use the detail route's exact query and variables so navigation can
    // reuse the result, even when its request is still in flight.
    const image = new Image();
    const subscription = client
      .query(CollectionContentDocument, { collectionId, id: String(id) })
      .subscribe(({ data }) => {
        const entity = data?.root.collection.content.entity;
        if (entity?.__typename !== "Image") return;

        const { src, srcSet } = renditionSource(entity.resized);
        image.fetchPriority = "low";
        image.srcset = srcSet;
        image.src = src;
        // A cancelled or failed preload shouldn't affect the active image.
        void image.decode().then(
          () => setDecoded(src),
          () => {},
        );
      });

    return () => {
      subscription.unsubscribe();
      image.removeAttribute("src");
      image.removeAttribute("srcset");
    };
  }, [client, collectionId, id]);

  return decoded;
}
