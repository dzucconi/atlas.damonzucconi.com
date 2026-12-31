import type { RenditionFragment } from "../generated/graphql";

export function renditionSource({ urls }: RenditionFragment) {
  return {
    src: urls._1x,
    srcSet: `${urls._2x} 2x, ${urls._3x} 3x`,
  };
}
