/**
 * Strips Spire Codex inline formatting tags (e.g. [gold]...[/gold], [blue]...[/blue])
 * while preserving line breaks for readable plain-text card descriptions.
 */
export function formatCardDescription(raw: string): string {
  return raw
    .replace(/\[\/?[a-z_]+(?:=[^\]]*)?\]/gi, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
