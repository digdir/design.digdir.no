import { profiles } from '~/_config/profiles';
import { SITE_NAME } from '~/_utils/metadata';
import { getProfilePages } from '~/_utils/profile-pages.server';

const markdownUrl = (path: string) => `https://${SITE_NAME}${path}.md`;

/** One line in a list of links: `- [title](url): description` */
const link = (title: string, path: string, description?: string) =>
  `- [${title}](${markdownUrl(path)})${description ? `: ${description}` : ''}`;

/**
 * `/llms.txt` – what the site is, and a link to the Markdown version of every
 * page, for language models. See https://llmstxt.org.
 */
export const loader = async () => {
  const sections = await Promise.all(
    profiles.map(async (profile) => {
      const pages = await getProfilePages(profile.slug);
      // Keep the categories together, in the order of the first page in each.
      const categories = [
        ...new Set(pages.map((page) => page.frontmatter.category || '')),
      ];
      pages.sort(
        (a, b) =>
          categories.indexOf(a.frontmatter.category || '') -
            categories.indexOf(b.frontmatter.category || '') ||
          (a.frontmatter.order ?? 0) - (b.frontmatter.order ?? 0),
      );

      return [
        `## ${profile.name}`,
        '',
        link(profile.name, `/${profile.slug}`, profile.description),
        ...pages.map(({ url, frontmatter }) =>
          link(
            [frontmatter.category, frontmatter.title || url]
              .filter(Boolean)
              .join(': '),
            url,
            frontmatter.description,
          ),
        ),
      ].join('\n');
    }),
  );

  const text = [
    `# ${SITE_NAME}`,
    '',
    '> Logo, farger, typografi, komponenter og maler for Digdir og merkevarene våre.',
    '',
    'Legg til `.md` på adressen til en side for å få den som Markdown. Den vanlige adressen svarer også med Markdown på `Accept: text/markdown`. Lenker til andre sider går til Markdown-versjonen.',
    '',
    'Hver profil har sine egne retningslinjer. Bruk sidene til profilen du jobber med, og ikke bland profilene.',
    '',
    sections.join('\n\n'),
    '',
  ].join('\n');

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
