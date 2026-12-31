import { Prose } from "@auspices/iris";

export function TextBody({ body }: { body: string }) {
  return (
    <Prose className="text-body">
      {body
        .trim()
        .split(/(?:\r?\n){2,}/)
        .map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
    </Prose>
  );
}
