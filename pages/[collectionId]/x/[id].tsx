import { Button, ButtonLink, Icon, Joined, Truncate } from "@auspices/iris";
import { useRouter } from "next/router";
import { useEffect } from "react";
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
import { usePreloadNeighbor } from "../../../lib/usePreloadNeighbor";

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
  const [{ data, error }] = useQuery({
    query: CollectionContentDocument,
    variables: { collectionId, id: String(query.id) },
    pause: !isReady,
  });
  const content = data?.root.collection.content;
  const decodedNext = usePreloadNeighbor(collectionId, content?.next?.id);
  const decodedPrevious = usePreloadNeighbor(
    collectionId,
    content?.previous?.id,
  );

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (
        !["ArrowLeft", "ArrowRight", "Escape"].includes(event.key) ||
        event.defaultPrevented ||
        event.isComposing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.closest('input, textarea, select, [role="menu"]')))
      )
        return;

      const link = document.querySelector<HTMLAnchorElement>(
        `.detail-nav a[aria-keyshortcuts="${event.key}"]`,
      );
      if (!link) return;
      event.preventDefault();
      link.click();
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  if (error || !data || !content) return <Loading failed={!!error} />;

  const { title } = data.root.collection;
  const { metadata, entity, next, previous } = content;
  const preloaded =
    entity.__typename === "Image" &&
    [decodedNext, decodedPrevious].includes(entity.resized.urls._1x);
  const action = actionFor(entity);

  function neighbor(item: Content["next"], key: "ArrowLeft" | "ArrowRight") {
    const label = key === "ArrowLeft" ? "Previous item" : "Next item";
    const arrow = key === "ArrowLeft" ? "←" : "→";
    if (!item)
      return (
        <Button disabled aria-label={label}>
          {arrow}
        </Button>
      );

    return (
      <ButtonLink
        aria-label={label}
        aria-keyshortcuts={key}
        href={`/${collectionId}/x/${item.id}`}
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
        <Joined className="detail-nav">
          <ButtonLink
            aria-keyshortcuts="Escape"
            href={`/${collectionId}?index=${content.position}`}
            onClick={navigate}
          >
            <Icon name="left" />
            <Truncate>{title}</Truncate>
          </ButtonLink>
          <ActionMenu title={entity.name} actions={[action]} />
          <Joined className="detail-arrows">
            {neighbor(previous, "ArrowLeft")}
            {neighbor(next, "ArrowRight")}
          </Joined>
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
              placeholder={preloaded ? undefined : entity.placeholder}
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
