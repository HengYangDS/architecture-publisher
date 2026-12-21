/**
 * The plates' facts as their record reads them, given by hand: each part's files in claim order, the number of
 * files read, the pin's date and release, and the spans of the age bands. A part's measured files are none unless
 * a test gives them through `part`.
 * @param {{ owned?: Map<string, string[]>, read?: number, date?: string | null, release?: string | null,
 *   spans?: readonly number[], part?: (component: { id: string }) => any }} [held]
 */
export const recordFacts = ({
  owned = new Map(),
  read = 0,
  date = null,
  release = null,
  spans = [7 * 86400, 30 * 86400, 90 * 86400],
  part = () => null,
} = {}) => ({
  owned: (id) => owned.get(id) ?? [],
  part,
  read,
  date,
  release,
  spans,
});
