/** A JSON-LD value: JSON primitives, arrays and nested nodes. */
export type JsonLdValue = string | number | boolean | null | ReadonlyArray<JsonLdValue> | JsonLdNode;

export interface JsonLdNode {
  readonly [property: string]: JsonLdValue;
}

export interface JsonLdGraph {
  readonly '@context': 'https://schema.org';
  readonly '@graph': ReadonlyArray<JsonLdNode>;
}

const UNSAFE_SCRIPT_CHARACTERS: Readonly<Record<string, string>> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

/**
 * Serializes JSON-LD for embedding in a `<script type="application/ld+json">` tag.
 *
 * CMS-provided strings (project titles, descriptions) end up in the payload, so
 * `<`, `>` and `&` are escaped to stop a value such as `</script>` from closing
 * the tag early. Line and paragraph separators are escaped for older parsers.
 * The output is still valid JSON that parses back to the same value.
 *
 * @param data - The JSON-LD document.
 * @returns A string that is safe to use as the script tag's inner HTML.
 */
export const serializeJsonLd = (data: JsonLdGraph): string =>
  JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, character => UNSAFE_SCRIPT_CHARACTERS[character] ?? character);
