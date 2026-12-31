import { ButtonLink, Cell, Joined } from "@auspices/iris";
import type { InlineFragment } from "../../generated/graphql";
import { navigate } from "../../lib/navigate";
import { Metadata } from "../core/Metadata";
import { Thumbnails } from "../core/Thumbnails";

type Collection = Extract<InlineFragment, { __typename: "Collection" }>;

export function InlineCollection({ collection }: { collection: Collection }) {
  const { contents, counts, metadata, name, slug } = collection;
  const remaining = counts.contents - contents.length;

  return (
    <Joined direction="vertical">
      <Metadata metadata={{ name, ...metadata }} />
      <Cell>
        <Thumbnails
          collectionId={slug}
          contents={contents}
          page={1}
          per={contents.length}
        >
          {remaining > 0 && (
            <ButtonLink
              href={
                contents.length
                  ? `/${slug}?page=2&per=${contents.length}`
                  : `/${slug}`
              }
              onClick={navigate}
            >
              View {remaining} more
            </ButtonLink>
          )}
        </Thumbnails>
      </Cell>
    </Joined>
  );
}
