import { Joined } from "@auspices/iris";
import type { CollectionInfoFragment } from "../../generated/graphql";
import { ActionMenu } from "./ActionMenu";
import { Meta } from "./Meta";
import { Metadata } from "./Metadata";
import { Pagination, type PaginationProps } from "./Pagination";

export function CollectionHeader({
  collection,
  pagination,
}: {
  collection: CollectionInfoFragment;
  pagination?: PaginationProps;
}) {
  const { key, title, slug, metadata } = collection;
  const actions = [
    { label: "open in auspic.es", href: `https://auspic.es/xs/${slug}` },
  ];
  if (key) {
    actions.unshift({
      label: "data",
      href: `https://glyph.labs.auspic.es/graph/${key}`,
    });
  }

  return (
    <>
      <Meta title={title} />
      <Joined direction="vertical">
        <ActionMenu title={title} actions={actions} />
        {pagination && <Pagination {...pagination} />}
        <Metadata metadata={metadata} />
      </Joined>
    </>
  );
}
