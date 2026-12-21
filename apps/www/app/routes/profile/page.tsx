import {
  Breadcrumbs,
  BreadcrumbsItem,
  BreadcrumbsLink,
  BreadcrumbsList,
  Heading,
  Paragraph,
} from '@digdir/designsystemet-react';
import cl from 'clsx/lite';
import {
  isRouteErrorResponse,
  Link as RRLink,
  useRouteLoaderData,
} from 'react-router';
import { MDXComponents } from '~/_components/mdx-components/mdx-components';
import { TableOfContents } from '~/_components/table-of-contents/toc';
import { getProfile } from '~/_config/profiles';
import { getProfilePage } from '~/_utils/files.server';
import { generateFromMdx } from '~/_utils/generate-from-mdx';
import { generateMetadata } from '~/_utils/metadata';
import { getTrail } from '~/_utils/page-trail';
import type { Route as LayoutRoute } from '../../layouts/profile/+types/layout';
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
    url: `/${profile.slug}/${file}`,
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
  loaderData: { code, frontmatter, toc, url },
}: Route.ComponentProps) {
  const { pages } = useRouteLoaderData(
    'layouts/profile/layout',
  ) as LayoutRoute.ComponentProps['loaderData'];
  // The pages above this one (`parent` in the frontmatter), and this page.
  // The profile itself is in the header, so the trail starts below it.
  const trail = getTrail(url, pages);
  const parent = trail.at(-2);

  // `toc: false` in the frontmatter gives the content the full width, for
  // pages built around a tool rather than text.
  const showToc = frontmatter.toc !== false;

  return (
    <div className={cl(classes.page, !showToc && classes.wide)}>
      <header className={classes.header}>
        {/* Only on pages with a page above them. */}
        {parent && (
          <Breadcrumbs aria-label='Du er her:' className={classes.breadcrumbs}>
            {/* Shown instead of the list on small screens. */}
            <BreadcrumbsLink asChild aria-label={`Tilbake til ${parent.title}`}>
              <RRLink to={parent.url}>{parent.title}</RRLink>
            </BreadcrumbsLink>
            <BreadcrumbsList>
              {trail.map((page) => (
                <BreadcrumbsItem key={page.url}>
                  <BreadcrumbsLink asChild>
                    <RRLink to={page.url}>{page.title}</RRLink>
                  </BreadcrumbsLink>
                </BreadcrumbsItem>
              ))}
            </BreadcrumbsList>
          </Breadcrumbs>
        )}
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
