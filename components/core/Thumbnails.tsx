import { Grid } from "@auspices/iris";
import type { ReactNode } from "react";
import type { ThumbnailFragment } from "../../generated/graphql";
import { Thumbnail } from "./Thumbnail";

type ThumbnailsProps = {
  collectionId: string;
  contents: { id: number; entity: ThumbnailFragment }[];
  page: number;
  per: number;
  children?: ReactNode;
};

export function Thumbnails({
  collectionId,
  contents,
  page,
  per,
  children,
}: ThumbnailsProps) {
  return (
    <Grid
      className="thumbnails"
      style={{
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 16rem), 1fr))",
      }}
    >
      {contents.map(({ id, entity }) => (
        <Thumbnail
          key={id}
          contentId={id}
          collectionId={collectionId}
          entity={entity}
          page={page}
          per={per}
        />
      ))}
      {children}
    </Grid>
  );
}
