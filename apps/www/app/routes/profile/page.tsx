import { Heading, Paragraph } from '@digdir/designsystemet-react';
import cl from 'clsx/lite';
import { isRouteErrorResponse } from 'react-router';
import { MDXComponents } from '~/_components/mdx-components/mdx-components';
import { TableOfContents } from '~/_components/table-of-contents/toc';
import { getProfile } from '~/_config/profiles';
import { getProfilePage } from '~/_utils/files.server';
import { generateFromMdx } from '~/_utils/generate-from-mdx';
import { generateMetadata } from '~/_utils/metadata';
import type { Route } from './+types/page';
import classes from './page.module.css';

export async function loader({ params }: Route.LoaderArgs) {
  const profile = getProfile(params.profile);
  // Prerendering requests pages with a trailing slash (`/digdir/typografi/`),
  // which would otherwise resolve to `typografi/.mdx`.
  const file = params['*']?.replace(/\/+$/, '');

  if (!profile || !file) {
    throw new Response('Not Found', { status: 404, statusText: 'Not Found' });
  }

  const fileContent = getProfilePage(profile.slug, `${file}.mdx`);

  if (!fileContent) {
    throw new Response('Not Found', { status: 404, statusText: 'Not Found' });
  }

  const result = await generateFromMdx(fileContent);

  return {
    code: result.code,
    frontmatter: result.frontmatter,
    toc: result.toc,
    profile,
  };
}

export const meta = ({ loaderData, params }: Route.MetaArgs) => {
  if (!loaderData) return [{ title: 'design.digdir.no' }];
  return generateMetadata({
    title: loaderData.frontmatter.title ?? 'design.digdir.no',
    description: loaderData.frontmatter.description,
    profile: loaderData.profile.name,
    pathname: `/${loaderData.profile.slug}/${params['*']?.replace(/\/+$/, '')}`,
  });
};

export default function Page({
  loaderData: { code, frontmatter, toc, profile },
}: Route.ComponentProps) {
  // `toc: false` in the frontmatter gives the content the full width, for
  // pages built around a tool rather than text.
  const showToc = frontmatter.toc !== false;

  return (
    <div className={cl(classes.page, !showToc && classes.wide)}>
      <header className={classes.header}>
        <Paragraph
          className={classes.category}
          data-size='lg'
          data-color={profile.mainColor}
        >
          {frontmatter.category}
        </Paragraph>
        <Heading level={1} data-size='lg'>
          {frontmatter.title}
        </Heading>
        {frontmatter.description && (
          <Paragraph data-size='lg' variant='long'>
            {frontmatter.description}
          </Paragraph>
        )}
      </header>
      {showToc && <TableOfContents items={toc} className={classes.toc} />}
      <div className={cl(classes.article, 'u-rich-text')}>
        <MDXComponents code={code} />
      </div>
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div>
        <Heading level={1} data-size='lg'>
          Fant ikke siden
        </Heading>
        <Paragraph>Vi fant ikke dokumentasjonssiden du lette etter.</Paragraph>
      </div>
    );
  }

  return (
    <div>
      <Heading level={1} data-size='lg'>
        Noe gikk galt
      </Heading>
      <Paragraph>
        {import.meta.env.DEV && error instanceof Error
          ? error.message
          : 'En uventet feil oppstod under lasting av siden.'}
      </Paragraph>
    </div>
  );
}
