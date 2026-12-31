import { Image } from "@auspices/iris";
import type {
  PreviewFragment,
  RenditionFragment,
} from "../../generated/graphql";
import { renditionSource } from "../../lib/rendition";

type ArtworkProps = {
  placeholder?: PreviewFragment["placeholder"];
  resized: RenditionFragment;
  alt: string;
  lazy?: boolean;
  indicator?: boolean;
};

export function Artwork({
  resized,
  placeholder,
  alt,
  lazy,
  indicator,
}: ArtworkProps) {
  return (
    <Image
      {...renditionSource(resized)}
      placeholder={placeholder?.urls._1x}
      width={resized.width}
      height={resized.height}
      alt={alt}
      loading={lazy ? "lazy" : "eager"}
      indicator={indicator}
    />
  );
}
