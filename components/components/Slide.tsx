import { ButtonLink, Image } from "@auspices/iris";
import { useEffect, useEffectEvent, useState } from "react";
import type { SlideFragment } from "../../generated/graphql";
import { TextBody } from "../core/TextBody";

type SlideProps = {
  entity: SlideFragment;
  paused: boolean;
  onNext: () => void;
};

export function Slide({ entity, paused, onNext }: SlideProps) {
  const [ready, setReady] = useState(entity.__typename !== "Image");
  const advance = useEffectEvent(onNext);

  useEffect(() => {
    if (!ready || paused) return;
    const timer = setTimeout(() => advance(), 5000);
    return () => clearTimeout(timer);
  }, [ready, paused]);

  switch (entity.__typename) {
    case "Image": {
      const { urls } = entity.resized;
      return (
        <div
          className="slide-image"
          style={{ backgroundImage: `url("${entity.placeholder.urls._1x}")` }}
        >
          <Image
            src={urls._1x}
            srcSet={`${urls._2x} 2x, ${urls._3x} 3x`}
            alt={entity.name}
            onLoad={() => setReady(true)}
            onError={() => setReady(true)}
          />
        </div>
      );
    }
    case "Text":
      return <TextBody body={entity.body} />;
    case "Collection":
      return <ButtonLink href={`/${entity.slug}`}>{entity.name}</ButtonLink>;
    case "Link":
    case "Attachment":
      return <ButtonLink href={entity.url}>{entity.name}</ButtonLink>;
  }
}
