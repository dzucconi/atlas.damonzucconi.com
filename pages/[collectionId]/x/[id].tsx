import { Button, ButtonLink, Icon, Joined, Truncate } from "@auspices/iris";
import { useRouter } from "next/router";
import { useQuery } from "urql";
import { ActionMenu } from "../../../components/core/ActionMenu";
import { Artwork } from "../../../components/core/Artwork";
import { Loading } from "../../../components/core/Loading";
import { Meta } from "../../../components/core/Meta";
import { Metadata } from "../../../components/core/Metadata";
import { TextBody } from "../../../components/core/TextBody";
import {
  CollectionContentDocument,
  type CollectionContentQuery,
} from "../../../generated/graphql";
import { navigate } from "../../../lib/navigate";
import { usePagination } from "../../../lib/usePagination";

type Content = CollectionContentQuery["root"]["collection"]["content"];

function actionFor(entity: Content["entity"]) {
  switch (entity.__typename) {
    case "Image":
      return {
        href: entity.url,
        label: `original (@${entity.width}×${entity.height})`,
      };
    case "Text":
      return {
        href: `https://www.google.com/search?q=${encodeURIComponent(entity.body)}`,
        label: `search for ${entity.name}`,
      };
    case "Collection":
      return { href: `/${entity.slug}`, label: "open collection" };
    case "Attachment":
    case "Link":
      return { href: entity.url, label: "open original" };
  }
}

export default function Show() {
  const { query, isReady } = useRouter();
  const collectionId = String(query.collectionId);
  const { page, per } = usePagination();
  const [{ data, error }] = useQuery({
    query: CollectionContentDocument,
    variables: { collectionId, id: String(query.id) },
    pause: !isReady,
  });

  if (error || !data) return <Loading failed={!!error} />;

  const { title, content } = data.root.collection;
  const { metadata, entity, next, previous } = content;
  const action = actionFor(entity);

  function neighbor(item: Content["next"], label: string, arrow: string) {
    if (!item)
      return (
        <Button disabled aria-label={label}>
          {arrow}
        </Button>
      );

    const target = Math.floor(item.position / per) + 1;
    return (
      <ButtonLink
        aria-label={label}
        href={`/${collectionId}/x/${item.id}?page=${target}&per=${per}`}
        onClick={navigate}
      >
        {arrow}
      </ButtonLink>
    );
  }

  return (
    <>
      <Meta
        title={title}
        image={entity.__typename === "Image" ? entity.meta.urls._1x : undefined}
      />
      <Joined direction="vertical">
        <Joined direction="responsive">
          <ButtonLink
            href={`/${collectionId}?page=${page}&per=${per}`}
            onClick={navigate}
          >
            <Icon name="left" />
            <Truncate>{title}</Truncate>
          </ButtonLink>
          <ActionMenu title={entity.name} actions={[action]} />
        </Joined>
        <Joined equal>
          {neighbor(previous, "Previous item", "←")}
          {neighbor(next, "Next item", "→")}
        </Joined>
        <Metadata metadata={metadata} />
      </Joined>
      <div className="detail">
        {entity.__typename === "Image" ? (
          <a
            className="original"
            href={entity.url}
            target="_blank"
            rel="noreferrer"
          >
            <Artwork
              resized={entity.resized}
              placeholder={entity.placeholder}
              alt={entity.name}
              indicator
            />
          </a>
        ) : entity.__typename === "Text" ? (
          <TextBody body={entity.body} />
        ) : (
          <ButtonLink href={action.href} onClick={navigate}>
            {entity.name}
          </ButtonLink>
        )}
      </div>
    </>
  );
}
