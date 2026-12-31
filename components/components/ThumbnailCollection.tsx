import { Image } from "@auspices/iris";
import type { ThumbnailFragment } from "../../generated/graphql";

type Collection = Extract<ThumbnailFragment, { __typename: "Collection" }>;

export function ThumbnailCollection({
  collection,
}: {
  collection: Collection;
}) {
  return (
    <span className="preview collection-preview">
      {collection.label}
      <span className="count">{collection.counts.contents || "∅"}</span>
      <span className="miniatures" aria-hidden>
        {collection.contents.map(({ id, entity }) => (
          <span key={id} data-type={entity.__typename}>
            {entity.__typename === "Image" ? (
              <Image
                src={entity.preview.urls._1x}
                srcSet={`${entity.preview.urls._2x} 2x`}
                alt=""
                loading="lazy"
              />
            ) : (
              <span>
                {entity.__typename === "Text"
                  ? entity.body
                  : entity.__typename === "Link"
                    ? entity.name
                    : entity.__typename === "Attachment"
                      ? entity.contentType
                      : entity.title}
              </span>
            )}
          </span>
        ))}
      </span>
    </span>
  );
}
