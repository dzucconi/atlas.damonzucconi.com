import { Joined, Slider, Toggle } from "@auspices/iris";
import { useRouter } from "next/router";
import { useDeferredValue, useState } from "react";
import { useQuery } from "urql";
import { Slide } from "../../components/components/Slide";
import { Loading } from "../../components/core/Loading";
import { Meta } from "../../components/core/Meta";
import { SlidesDocument } from "../../generated/graphql";

const PAGE_SIZE = 25;

export default function Slides() {
  const { query, isReady } = useRouter();
  const id = String(query.collectionId);
  return isReady ? <Slideshow key={id} id={id} /> : <Loading />;
}

function Slideshow({ id }: { id: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const displayedIndex = useDeferredValue(index);
  const page = Math.floor(displayedIndex / PAGE_SIZE) + 1;
  const [{ data, error }] = useQuery({
    query: SlidesDocument,
    variables: { id, per: PAGE_SIZE, page },
  });

  if (error || !data) return <Loading failed={!!error} />;

  const { contents, counts, title } = data.root.collection;
  const total = counts.contents;
  const current = contents[displayedIndex % PAGE_SIZE];

  return (
    <div className="slideshow" data-iris-theme="dark">
      <Meta title={title} />
      <div className="frame">
        {current ? (
          <Slide
            key={current.id}
            entity={current.entity}
            paused={paused || total <= 1 || displayedIndex !== index}
            onNext={() => setIndex((index + 1) % total)}
          />
        ) : (
          <span>No slides available</span>
        )}
        {total > 1 && (
          <Joined size="small" className="slide-controls">
            <Slider
              label="Figure"
              min={1}
              max={total}
              value={[index + 1]}
              readout={`${index + 1} / ${total}`}
              onValueChange={([value]) => setIndex(value - 1)}
            />
            <Toggle
              pressed={paused}
              onPressedChange={setPaused}
              aria-label="Pause slideshow"
            >
              {paused ? "Play" : "Pause"}
            </Toggle>
          </Joined>
        )}
      </div>
    </div>
  );
}
