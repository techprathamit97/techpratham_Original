/**
 * Safely serialize a value for embedding inside an inline
 * <script type="application/ld+json"> tag via dangerouslySetInnerHTML.
 *
 * JSON.stringify does NOT escape "<", ">", "&" or the U+2028 / U+2029
 * line/paragraph separators, so a value such as
 * `</script><script>alert(1)</script>` (e.g. reflected from a URL path
 * segment) would break out of the script element and execute. Escaping these
 * characters as their \uXXXX forms keeps the JSON semantically identical while
 * making an HTML/script breakout impossible.
 *
 * The U+2028 / U+2029 needles are built with String.fromCharCode so this
 * source file stays pure ASCII (those raw characters are themselves line
 * terminators and break the parser if written literally).
 *
 * Usage:
 *   <script
 *     type="application/ld+json"
 *     dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }}
 *   />
 */
export function safeJsonLd(value: unknown): string {
  const lineSep = String.fromCharCode(0x2028);
  const paraSep = String.fromCharCode(0x2029);
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .split(lineSep)
    .join("\\u2028")
    .split(paraSep)
    .join("\\u2029");
}
