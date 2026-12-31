import { ButtonLink, Stack } from "@auspices/iris";
import type { InlineFragment } from "../../generated/graphql";
import { Artwork } from "../core/Artwork";
import { Metadata } from "../core/Metadata";
import { TextBody } from "../core/TextBody";
import { AttachmentFile } from "../core/Thumbnail";
import { InlineCollection } from "./InlineCollection";

export function Inline({ entity }: { entity: InlineFragment }) {
  switch (entity.__typename) {
    case "Image":
      return (
        <Stack>
          <a href={entity.url} target="_blank" rel="noreferrer">
            <Artwork
              resized={entity.resized}
              placeholder={entity.placeholder}
              alt={entity.label}
              lazy
              indicator
            />
          </a>
          <Metadata metadata={{ name: entity.label }} />
        </Stack>
      );
    case "Link":
      return (
        <ButtonLink
          className="url"
          href={entity.url}
          target="_blank"
          rel="noreferrer"
        >
          {entity.url}
        </ButtonLink>
      );
    case "Text":
      return <TextBody body={entity.body} />;
    case "Attachment":
      return (
        <div className="attachment">
          <AttachmentFile entity={entity} />
        </div>
      );
    case "Collection":
      return <InlineCollection collection={entity} />;
  }
}
