import { Heading, Link, Paragraph } from '@digdir/designsystemet-react';
import cl from 'clsx/lite';
import type { CSSProperties } from 'react';
import { Link as RRLink, useRouteLoaderData } from 'react-router';
import { ProfileIllustration } from '~/_components/profile-illustration/profile-illustration';
import { getProfile, type Profile } from '~/_config/profiles';
import { getThemeColors } from '~/_config/themes';
import { renderIcon } from '~/_utils/icon.server';
import { generateMetadata } from '~/_utils/metadata';
import { getProfilePages } from '~/_utils/profile-pages.server';
import type { Route as LayoutRoute } from '../../layouts/profile/+types/layout';
import type { Route } from './+types/profile';
import classes from './profile.module.css';

type FeaturedLink = {
  title: string;
  url: string;
  order: number;
  /** The icon's SVG markup, if any. */
  icon?: string;
};

/**
 * Pages with `landing_page: true` in their frontmatter are featured on the
 * profile's front page, with the Aksel icon named in `icon`: one box per
 * category. A page can be featured here without being in the sidebar.
 */
export const loader = async ({ params }: Route.LoaderArgs) => {
  const profile = getProfile(params.profile);
  const featured: Record<string, FeaturedLink[]> = {};

  if (profile) {
    for (const { url, frontmatter } of await getProfilePages(profile.slug)) {
      if (frontmatter.landing_page !== true) continue;
      const category = frontmatter.category || '';
      featured[category] ??= [];
      featured[category].push({
        title: frontmatter.sidebar_title || frontmatter.title || url,
        url,
        order: frontmatter.order ?? 0,
        icon: renderIcon(frontmatter.icon),
      });
    }
  }

  for (const links of Object.values(featured)) {
    links.sort((a, b) => a.order - b.order);
  }

  return { featured };
};

export const meta = ({ params }: Route.MetaArgs) => {
  const profile = getProfile(params.profile);
  return generateMetadata({
    title: profile?.name ?? 'Profil',
    description: profile?.description,
    pathname: profile ? `/${profile.slug}` : undefined,
  });
};

export default function ProfileIndex({
  loaderData: { featured },
}: Route.ComponentProps) {
  const data = useRouteLoaderData(
    'layouts/profile/layout',
  ) as LayoutRoute.ComponentProps['loaderData'];

  const { profile, groups } = data;
  const hasFeatured = Object.keys(featured).length > 0;
  // The boxes come in the same order as the categories in the sidebar.
  const order = Object.keys(groups);
  const position = (category: string) =>
    order.includes(category) ? order.indexOf(category) : order.length;
  const boxes = Object.entries(featured)
    .map(([category, links]) => ({ category, links }))
    .sort((a, b) => position(a.category) - position(b.category));
  const hasPages = Object.keys(groups).length > 0;

  return (
    <>
      <div className={classes.header}>
        <Heading level={1} data-size='lg'>
          {profile.name}
        </Heading>
        <Paragraph data-size='lg'>{profile.description}</Paragraph>
      </div>
      {!hasPages && <EmptyProfile profile={profile} />}
      {hasFeatured ? (
        <FeaturedBoxes
          boxes={boxes}
          colors={getBoxColors(profile.theme, profile.mainColor)}
        />
      ) : (
        Object.entries(groups).map(([category, links]) => (
          <section key={category} className={classes.section}>
            {category && (
              <Heading
                level={2}
                data-size='sm'
                className={classes.categoryTitle}
              >
                {category}
              </Heading>
            )}
            <ul className={classes.grid} data-color={profile.mainColor}>
              {links.map((link) => (
                <li key={link.url}>
                  <RRLink
                    to={link.url}
                    className={cl(classes.card, 'ds-focus')}
                  >
                    <Heading level={3} data-size='xs'>
                      {link.title}
                    </Heading>
                  </RRLink>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}

/**
 * Shown for a profile that has no pages yet: a panel that looks like the
 * profile's card on the front page.
 */
const EmptyProfile = ({ profile }: { profile: Profile }) => (
  <div
    className={classes.empty}
    style={{ '--card-color': profile.card.color } as CSSProperties}
    data-color-scheme='light'
  >
    <div className={classes.emptyText}>
      <Heading level={2} data-size='xs'>
        Denne siden er under arbeid
      </Heading>
      <Paragraph>
        Vi har ikke lagt ut retningslinjer for {profile.name} ennå. I
        mellomtiden kan du se{' '}
        <Link asChild data-color='neutral'>
          <RRLink to='/digdir'>profilen til Digdir</RRLink>
        </Link>{' '}
        eller gå tilbake til{' '}
        <Link asChild data-color='neutral'>
          <RRLink to='/'>alle profilene</RRLink>
        </Link>
        .
      </Paragraph>
    </div>
    <ProfileIllustration
      slug={profile.slug}
      className={classes.emptyIllustration}
    />
  </div>
);

/** The theme's own colours, one per box in turn. */
const getBoxColors = (theme: string, mainColor: string) => {
  const colors = getThemeColors(theme).filter(
    (color) => color !== 'accent' && color !== 'neutral',
  );
  return colors.length ? colors : [mainColor];
};

/** One box per category, listing that category's featured pages. */
const FeaturedBoxes = ({
  boxes,
  colors,
}: {
  boxes: { category: string; links: FeaturedLink[] }[];
  colors: string[];
}) => {
  return (
    <ul className={classes.boxes}>
      {boxes.map(({ category, links }, index) => (
        <li
          key={category}
          className={classes.box}
          data-color={colors[index % colors.length]}
        >
          {category && (
            <Heading level={2} data-size='xs'>
              {category}
            </Heading>
          )}
          <ul className={classes.boxLinks}>
            {links.map((link) => (
              <li key={link.url}>
                <Link asChild data-color='neutral' className={classes.boxLink}>
                  <RRLink to={link.url}>
                    <span
                      className={classes.boxIcon}
                      // biome-ignore lint/security/noDangerouslySetInnerHtml: icon markup rendered by us in the loader
                      dangerouslySetInnerHTML={{
                        __html: link.icon ?? '',
                      }}
                    />
                    {link.title}
                  </RRLink>
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
};
