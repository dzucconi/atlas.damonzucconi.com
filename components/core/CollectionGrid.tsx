import { Stack } from "@auspices/iris";
import { useRouter } from "next/router";
import { useQuery } from "urql";
import { CollectionDocument } from "../../generated/graphql";
import { usePagination } from "../../lib/usePagination";
import { BottomNav } from "./BottomNav";
import { CollectionHeader } from "./CollectionHeader";
import { Loading } from "./Loading";
import { Thumbnails } from "./Thumbnails";

export function CollectionGrid({ home = false }: { home?: boolean }) {
  const { query, isReady } = useRouter();
  const id = home ? "atlas" : String(query.collectionId);
  const { page, per } = usePagination();
  const [{ error, data }] = useQuery({
    query: CollectionDocument,
    variables: { id, page, per },
    pause: !isReady,
  });

  if (error || !data) return <Loading failed={!!error} />;

  const { collection } = data.root;
  const pagination = {
    page,
    per,
    total: collection.counts.contents,
    href: home ? "/" : `/${id}`,
  };

  return (
    <Stack className="collection">
      <CollectionHeader collection={collection} pagination={pagination} />
      <Thumbnails
        collectionId={home ? collection.slug : id}
        contents={
          home
            ? collection.contents.filter(
                ({ entity }) => entity.__typename === "Image",
              )
            : collection.contents
        }
        page={page}
        per={per}
      />
      <BottomNav {...pagination} />
    </Stack>
  );
}
