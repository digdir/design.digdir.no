import { join } from 'node:path';
import { Heading, Paragraph } from '@digdir/designsystemet-react';
import { MDXComponents } from '~/_components/mdx-components/mdx-components';
import { getFileFromContentDir, SITE_CONTENT_DIR } from '~/_utils/files.server';
import { generateFromMdx } from '~/_utils/generate-from-mdx';
import { generateMetadata } from '~/_utils/metadata';
import type { Route } from './+types/page';
import classes from './page.module.css';

/**
 * One of the site's own pages: `/informasjonskapsler` shows
 * `app/content/_site/informasjonskapsler.mdx`. Each file there gets a route to
 * this page in `routes.ts`.
 */
export async function loader({ url }: Route.LoaderArgs) {
  const path = url.pathname.replace(/^\/+|\/+$/g, '');
  const fileContent = getFileFromContentDir(
    join(SITE_CONTENT_DIR, `${path}.mdx`),
  );

  if (!fileContent) {
    throw new Response('Not Found', { status: 404, statusText: 'Not Found' });
  }

  const { code, frontmatter } = await generateFromMdx(fileContent);
  return { code, frontmatter };
}

export const meta = ({ loaderData }: Route.MetaArgs) =>
  generateMetadata({
    title: loaderData?.frontmatter.title ?? '',
    description: loaderData?.frontmatter.description,
  });

export default function SitePage({
  loaderData: { code, frontmatter },
}: Route.ComponentProps) {
  return (
    <>
      <header className={classes.header}>
        <Heading level={1} data-size='lg'>
          {frontmatter.title}
        </Heading>
        {frontmatter.description && (
          <Paragraph data-size='lg' variant='long'>
            {frontmatter.description}
          </Paragraph>
        )}
      </header>
      <div className='u-rich-text'>
        <MDXComponents code={code} />
      </div>
    </>
  );
}
