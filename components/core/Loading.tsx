import { Button, Joined, LoadingCell, Notice } from "@auspices/iris";
import { Meta } from "./Meta";

export function Loading({ failed = false }: { failed?: boolean }) {
  return (
    <>
      <Meta title={failed ? "Unavailable" : "Atlas"} />
      {failed ? (
        <Joined direction="vertical">
          <Notice role="alert">Couldn’t load this page.</Notice>
          <Button onClick={() => window.location.reload()}>Try again</Button>
        </Joined>
      ) : (
        <LoadingCell role="status" aria-label="Loading" />
      )}
    </>
  );
}
