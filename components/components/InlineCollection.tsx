import { ButtonLink, Cell, Joined } from "@auspices/iris";
import type { InlineFragment } from "../../generated/graphql";
import { navigate } from "../../lib/navigate";
import { Metadata } from "../core/Metadata";
import { Thumbnail } from "../core/Thumbnail";

type Collection = Extract<InlineFragment, { __typename: "Collection" }>;

export function InlineCollection({ collection }: { collection: Collection }) {
  const { contents, counts, metadata, name, slug } = collection;
  const remaining = counts.contents - contents.length;

  return (
    <Joined direction="vertical">
      <Metadata metadata={{ name, ...metadata }} />
      <Cell>
        <div className="thumbnails">
          {contents.map(({ id, entity }) => (
            <Thumbnail
              key={id}
              contentId={id}
              collectionId={slug}
              entity={entity}
            />
          ))}
          {remaining > 0 && (
            <ButtonLink
              href={`/${slug}?index=${contents.length}`}
              onClick={navigate}
            >
              View {remaining} more
            </ButtonLink>
          )}
        </div>
      </Cell>
    </Joined>
  );
}
