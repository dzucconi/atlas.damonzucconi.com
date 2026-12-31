import { Image } from "@auspices/iris";
import type {
  PreviewFragment,
  RenditionFragment,
} from "../../generated/graphql";

type ArtworkProps = PreviewFragment & {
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
  const { width, height, urls } = resized;
  return (
    <Image
      src={urls._1x}
      srcSet={`${urls._2x} 2x, ${urls._3x} 3x`}
      placeholder={placeholder.urls._1x}
      width={width}
      height={height}
      alt={alt}
      loading={lazy ? "lazy" : "eager"}
      indicator={indicator}
    />
  );
}
