import { DefinitionList } from "@auspices/iris";

export function Metadata({ metadata }: { metadata: Record<string, unknown> }) {
  const definitions = Object.entries(metadata ?? {}).map(([term, value]) => {
    const definition = value == null ? "" : String(value);
    const href = /^https?:\/\//i.test(definition)
      ? definition
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(definition)
        ? `mailto:${definition}`
        : undefined;
    return { term, definition, href };
  });

  return definitions.length ? (
    <DefinitionList size="small" definitions={definitions} />
  ) : null;
}
