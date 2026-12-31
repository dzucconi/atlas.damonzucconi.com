import { ButtonLink, Image, PlainButton } from "@auspices/iris";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { SlideFragment } from "../../generated/graphql";
import { renditionSource } from "../../lib/rendition";
import { TextBody } from "../core/TextBody";

type SlideProps = {
  entity: SlideFragment;
  index: number;
  offset: number;
  count: number;
  total: number;
  paused: boolean;
  onTogglePause: () => void;
  onSelect: (index: number) => void;
  onStep: (step: number) => void;
};

export function Slide({
  entity,
  index,
  offset,
  count,
  total,
  paused,
  onTogglePause,
  onSelect,
  onStep,
}: SlideProps) {
  const [ready, setReady] = useState(entity.__typename !== "Image");
  const [holding, setHolding] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const pressedAt = useRef(0);

  const keyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.metaKey || event.altKey || event.ctrlKey) return;
    switch (event.key) {
      case "ArrowLeft":
        onStep(-1);
        break;
      case "ArrowRight":
        onStep(1);
        break;
      case "Home":
        onSelect(0);
        break;
      case "End":
        onSelect(total - 1);
        break;
      case " ":
        if (!event.repeat) onTogglePause();
        break;
      default:
        return;
    }
    event.preventDefault();
  });

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => keyDown(event);
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("keydown", handleKey);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <>
      <SlideContent entity={entity} onReady={() => setReady(true)} />
      {total > 1 && (
        <>
          {[-1, 1].map((step) => (
            <PlainButton
              key={step}
              className="slide-tap"
              aria-label={step === -1 ? "Previous slide" : "Next slide"}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                pressedAt.current = event.timeStamp;
                setHolding(true);
              }}
              onLostPointerCapture={() => setHolding(false)}
              onContextMenu={(event) => event.preventDefault()}
              onClick={(event) => {
                if (
                  event.detail === 0 ||
                  event.timeStamp - pressedAt.current < 250
                ) {
                  onStep(step);
                }
              }}
            />
          ))}
          <div className="slide-progress">
            {Array.from({ length: count }, (_, i) => {
              const target = offset + i;
              return (
                <PlainButton
                  key={target}
                  aria-label={`Figure ${target + 1}`}
                  aria-current={target === index ? "step" : undefined}
                  tabIndex={-1}
                  onClick={() => onSelect(target)}
                >
                  <span className="slide-track">
                    {target < index && <span />}
                    {target === index && ready && (
                      <span
                        className="slide-fill"
                        style={{
                          animationPlayState:
                            paused || holding || hidden ? "paused" : "running",
                        }}
                        onAnimationEnd={() => onStep(1)}
                      />
                    )}
                  </span>
                </PlainButton>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

function SlideContent({
  entity,
  onReady,
}: {
  entity: SlideFragment;
  onReady: () => void;
}) {
  switch (entity.__typename) {
    case "Image": {
      const { width, height } = entity.resized;
      const ratio = width / height;
      return (
        <div
          className="slide-image"
          style={{ backgroundImage: `url("${entity.placeholder.urls._1x}")` }}
        >
          <span
            style={{
              width: `min(100cqw, ${ratio * 100}cqh)`,
              aspectRatio: ratio,
            }}
          >
            <Image
              {...renditionSource(entity.resized)}
              placeholder={entity.placeholder.urls._1x}
              alt={entity.name}
              onLoad={onReady}
              onError={onReady}
            />
          </span>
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
