/** Every page in a profile, by URL: its short title and its parent page. */
export type PageTree = Record<string, { title: string; parent?: string }>;

/**
 * A page and the pages above it, from the top. A page names its parent with
 * `parent` in its frontmatter, as a URL like `/digdir/sprakprofil/skriv-klart`.
 */
export const getTrail = (url: string, pages: PageTree) => {
  const trail: { url: string; title: string }[] = [];
  let current: string | undefined = url;
  while (current && pages[current] && !trail.some((p) => p.url === current)) {
    trail.unshift({ url: current, title: pages[current].title });
    current = pages[current].parent;
  }
  return trail;
};
