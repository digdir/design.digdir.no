import { Button, Link } from '@digdir/designsystemet-react';
import {
  ChevronDownIcon,
  ChevronRightLastIcon,
  XMarkIcon,
} from '@navikt/aksel-icons';
import cl from 'clsx/lite';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link as RRLink, useLocation } from 'react-router';
import type { Profile } from '~/_config/profiles';
import { getTrail, type PageTree } from '~/_utils/page-trail';
import classes from './sidebar.module.css';

export type SidebarLink = { title: string; url: string };
export type SidebarGroups = Record<string, SidebarLink[]>;

export type SidebarProps = {
  /** The currently active profile. */
  profile: Profile;
  groups: SidebarGroups;
  /** Every page, so a page that is not in the menu can mark its parent. */
  pages: PageTree;
  /** Hide category headings when content isn't grouped into named categories. */
  hideGroupTitle?: boolean;
  /** Categories that start closed, unless they hold the current page. */
  collapsed?: string[];
};

const MENU_ID = 'sidebar-nav';

export const Sidebar = ({
  profile,
  groups,
  pages,
  hideGroupTitle,
  collapsed,
}: SidebarProps) => {
  const { pathname } = useLocation();
  // Prerendered pages are requested with a trailing slash.
  const currentPath = pathname.replace(/\/+$/, '');
  // The current page, or the nearest page above it that is in the menu.
  const menuUrls = Object.values(groups).flatMap((links) =>
    links.map((link) => link.url),
  );
  const markedUrl = getTrail(currentPath, pages)
    .map((page) => page.url)
    .reverse()
    .find((url) => menuUrls.includes(url));
  const marked: Marked = markedUrl
    ? { url: markedUrl, current: markedUrl === currentPath }
    : undefined;

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  // On small screens the navigation is a popover, opened with a button.
  const closeMenu = useCallback(() => closeButtonRef.current?.click(), []);

  // Close the popover if the screen gets wide enough to show the sidebar.
  useEffect(() => {
    const wideScreen = window.matchMedia('(min-width: 959px)');
    wideScreen.addEventListener('change', closeMenu);
    return () => wideScreen.removeEventListener('change', closeMenu);
  }, [closeMenu]);

  return (
    <aside className={cl(classes.sidebar, 'l-sidebar-left')}>
      <Button
        className={classes.openButton}
        variant='secondary'
        data-color='neutral'
        popoverTarget={MENU_ID}
        popoverTargetAction='show'
      >
        Vis sidemeny
        <ChevronRightLastIcon aria-hidden />
      </Button>
      <nav
        id={MENU_ID}
        popover='auto'
        className={classes.menu}
        aria-label={profile.name}
        data-color={profile.mainColor}
      >
        <Button
          ref={closeButtonRef}
          className={classes.closeButton}
          icon
          variant='secondary'
          data-color='neutral'
          popoverTarget={MENU_ID}
          popoverTargetAction='hide'
          aria-label='Lukk sidemeny'
        >
          <XMarkIcon aria-hidden />
        </Button>
        {Object.entries(groups).map(([category, links]) =>
          !hideGroupTitle && category ? (
            <CollapsibleGroup
              key={category}
              title={category}
              links={links}
              marked={marked}
              defaultOpen={!collapsed?.includes(category)}
              onNavigate={closeMenu}
            />
          ) : (
            <div key={category} className={classes.group}>
              <LinkList links={links} marked={marked} onNavigate={closeMenu} />
            </div>
          ),
        )}
      </nav>
    </aside>
  );
};

/** The menu link to mark: the current page, or a page above it. */
type Marked = { url: string; current: boolean } | undefined;

const CollapsibleGroup = ({
  title,
  links,
  marked,
  defaultOpen,
  onNavigate,
}: {
  title: string;
  links: SidebarLink[];
  marked: Marked;
  defaultOpen: boolean;
  onNavigate: () => void;
}) => {
  const listId = useId();
  const containsActive = links.some((link) => link.url === marked?.url);
  const [open, setOpen] = useState(defaultOpen || containsActive);

  // Make sure the group with the current page is visible after navigating.
  useEffect(() => {
    if (containsActive) setOpen(true);
  }, [containsActive]);

  return (
    <div className={classes.group}>
      <h3 className={classes.groupHeading}>
        <Button
          className={classes.groupToggle}
          data-variant='tertiary'
          data-color='neutral'
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((value) => !value)}
        >
          <ChevronDownIcon className={classes.groupChevron} aria-hidden />
          {title}
        </Button>
      </h3>
      <LinkList
        id={listId}
        links={links}
        marked={marked}
        hidden={!open}
        onNavigate={onNavigate}
      />
    </div>
  );
};

const LinkList = ({
  links,
  marked,
  id,
  hidden,
  onNavigate,
}: {
  links: SidebarLink[];
  marked: Marked;
  id?: string;
  hidden?: boolean;
  onNavigate: () => void;
}) => (
  <ul id={id} hidden={hidden}>
    {links.map((link) => (
      <li key={link.url}>
        <Link asChild>
          <RRLink
            to={link.url}
            // `page` on the current page, `true` on a page above it.
            aria-current={
              link.url === marked?.url
                ? marked.current
                  ? 'page'
                  : 'true'
                : undefined
            }
            className={classes.link}
            onClick={onNavigate}
          >
            {link.title}
          </RRLink>
        </Link>
      </li>
    ))}
  </ul>
);
