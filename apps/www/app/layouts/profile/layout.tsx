import { Heading, Paragraph } from '@digdir/designsystemet-react';
import cl from 'clsx/lite';
import { isRouteErrorResponse, Outlet } from 'react-router';
import { NotFound } from '~/_components/not-found/not-found';
import { Sidebar, type SidebarGroups } from '~/_components/sidebar/sidebar';
import { getProfile } from '~/_config/profiles';
import { generateMetadata } from '~/_utils/metadata';
import type { PageTree } from '~/_utils/page-trail';
import { getProfilePages } from '~/_utils/profile-pages.server';
import siteClasses from '../site/layout.module.css';
import type { Route } from './+types/layout';
import classes from './layout.module.css';

/**
 * Sidebar categories for developers. They are listed after the profile's own
 * categories, and start closed.
 */
const COLLAPSED_CATEGORIES = ['Komponenter'];

export const loader = async ({ params }: Route.LoaderArgs) => {
  const profile = getProfile(params.profile);
  if (!profile) {
    throw new Response('Not Found', { status: 404, statusText: 'Not Found' });
  }

  type NavItem = { title: string; url: string; order: number };
  const grouped: Record<string, NavItem[]> = {};
  const pages: PageTree = {};

  // Build the sidebar navigation from each page's frontmatter.
  for (const { url, frontmatter } of await getProfilePages(profile.slug)) {
    const title = frontmatter.sidebar_title || frontmatter.title || url;
    pages[url] = { title, parent: frontmatter.parent };

    if (frontmatter.sidebar === false) continue;

    const category = frontmatter.category || '';

    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push({ title, url, order: frontmatter.order ?? 0 });
  }

  // Sort each category by the `order` frontmatter field.
  for (const category in grouped) {
    grouped[category].sort((a, b) => a.order - b.order);
  }

  // Categories come in the order their files are read – move the collapsed
  // ones last.
  const groups: SidebarGroups = {};
  const isCollapsed = (category: string) =>
    COLLAPSED_CATEGORIES.includes(category);
  for (const category of [
    ...Object.keys(grouped).filter((category) => !isCollapsed(category)),
    ...Object.keys(grouped).filter(isCollapsed),
  ]) {
    groups[category] = grouped[category];
  }

  return { profile, groups, pages };
};

/** The title when the profile is not found. The pages set their own. */
export const meta = ({ error }: Route.MetaArgs) =>
  error
    ? generateMetadata({
        title:
          isRouteErrorResponse(error) && error.status === 404
            ? 'Fant ikke siden'
            : 'Noe gikk galt',
      })
    : [];

export default function ProfileLayout({
  loaderData: { profile, groups, pages },
}: Route.ComponentProps) {
  const hasCategories = Object.keys(groups).some((category) => category !== '');
  const hasPages = Object.keys(groups).length > 0;

  return (
    <div className='l-content-container' data-profile={profile.slug}>
      {/* A profile without pages has nothing to list in a sidebar. */}
      {hasPages && (
        <Sidebar
          profile={profile}
          groups={groups}
          pages={pages}
          hideGroupTitle={!hasCategories}
          collapsed={COLLAPSED_CATEGORIES}
        />
      )}
      <div
        className={cl(classes.content, !hasPages && classes.noSidebar)}
        id='content'
      >
        <Outlet />
      </div>
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) {
    // Any address that is not a page ends up here, as `/:profile` matches it.
    // There is no profile, so the page is centred like the site's own pages.
    return (
      <div className={siteClasses.content}>
        <NotFound />
      </div>
    );
  }

  return (
    <div className='l-content-container'>
      <div className={classes.content}>
        <Heading level={1} data-size='lg'>
          Noe gikk galt
        </Heading>
        <Paragraph>
          {import.meta.env.DEV && error instanceof Error
            ? error.message
            : 'En uventet feil oppstod.'}
        </Paragraph>
      </div>
    </div>
  );
}
