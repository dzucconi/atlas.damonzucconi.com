import { FileLink } from "@auspices/iris";
import type { ThumbnailFragment } from "../../generated/graphql";
import { navigate } from "../../lib/navigate";
import { ThumbnailCollection } from "../components/ThumbnailCollection";
import { Artwork } from "./Artwork";

type ThumbnailProps = {
  collectionId: string;
  contentId: number;
  entity: ThumbnailFragment;
};

export function Thumbnail({ collectionId, contentId, entity }: ThumbnailProps) {
  const href = `/${collectionId}/x/${contentId}`;
  const { label } = entity;
  switch (entity.__typename) {
    case "Image": {
      const { width, height } = entity.thumb;
      return (
        <FileLink
          href={href}
          onClick={navigate}
          label={label}
          meta={`${entity.width}×${entity.height}`}
        >
          <span
            style={{
              width: `${Math.min(1, width / height) * 100}%`,
              maxWidth: width,
            }}
          >
            <Artwork
              resized={entity.thumb}
              placeholder={entity.placeholder}
              alt=""
              lazy
            />
          </span>
        </FileLink>
      );
    }
    case "Text":
      return (
        <FileLink href={href} onClick={navigate} label={label}>
          <span className="preview text-preview">{entity.blurb}</span>
        </FileLink>
      );
    case "Link":
      return (
        <FileLink href={entity.url} label={label}>
          <span className="preview link-preview">
            <span>{label}</span>
          </span>
        </FileLink>
      );
    case "Attachment":
      return <AttachmentFile entity={entity} />;
    case "Collection":
      return (
        <FileLink
          href={`/${entity.slug}`}
          onClick={navigate}
          label={label}
          meta={entity.updatedAt}
        >
          <ThumbnailCollection collection={entity} />
        </FileLink>
      );
  }
}

export function AttachmentFile({
  entity,
}: {
  entity: Extract<ThumbnailFragment, { __typename: "Attachment" }>;
}) {
  return (
    <FileLink href={entity.url} label={entity.label}>
      <span className="preview attachment-preview">
        <span>
          {entity.contentType}
          {entity.fileSize && ` (${entity.fileSize})`}
        </span>
      </span>
    </FileLink>
  );
}
