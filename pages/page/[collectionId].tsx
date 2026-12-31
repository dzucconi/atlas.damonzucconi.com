import { Stack } from "@auspices/iris";
import { useRouter } from "next/router";
import { useQuery } from "urql";
import { Inline } from "../../components/components/Inline";
import { CollectionHeader } from "../../components/core/CollectionHeader";
import { Loading } from "../../components/core/Loading";
import { Metadata } from "../../components/core/Metadata";
import { Pagination } from "../../components/core/Pagination";
import { PageDocument } from "../../generated/graphql";
import { usePagination } from "../../lib/usePagination";

export default function Page() {
  const { query, isReady } = useRouter();
  const id = String(query.collectionId);
  const { page, per } = usePagination(50);
  const [{ error, data }] = useQuery({
    query: PageDocument,
    variables: { id, page, per },
    pause: !isReady,
  });

  if (error || !data) return <Loading failed={!!error} />;

  const { collection } = data.root;
  const pagination = {
    page,
    per,
    total: collection.counts.contents,
    href: `/page/${id}`,
  };

  return (
    <Stack className="inline-page">
      <CollectionHeader collection={collection} pagination={pagination} />
      {collection.contents.map(({ id, entity, metadata }) => (
        <Stack key={id}>
          <Inline entity={entity} />
          <Metadata metadata={metadata} />
        </Stack>
      ))}
      <Pagination {...pagination} />
    </Stack>
  );
}
