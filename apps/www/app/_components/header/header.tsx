import cl from 'clsx/lite';
import { useCallback, useState } from 'react';
import { Link as RRLink, useParams } from 'react-router';
import { ProfileSwitcher } from '~/_components/profile-switcher/profile-switcher';
import { SearchDialog } from '~/_components/search-dialog/search-dialog';
import { SearchTrigger } from '~/_components/search-dialog/search-trigger';
import { ThemeToggle } from '~/_components/theme-toggle/theme-toggle';
import { getProfile } from '~/_config/profiles';
import classes from './header.module.css';

/** The site header: logo, current profile, search, theme and profile switcher. */
export function Header() {
  const profile = getProfile(useParams().profile);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  return (
    <>
      <header className={classes.header} data-color='neutral'>
        <div className={classes.inner}>
          <RRLink to='/' className={cl(classes.logo, 'ds-focus')}>
            <span
              className={classes.logoMark}
              role='img'
              aria-label='design.digdir.no'
            />
          </RRLink>
          {profile && (
            <>
              <span className={classes.separator} aria-hidden='true'>
                /
              </span>
              <RRLink
                to={`/${profile.slug}`}
                className={cl(classes.profile, 'ds-focus')}
              >
                {profile.name}
              </RRLink>
            </>
          )}
          <div className={classes.actions}>
            <SearchTrigger onClick={openSearch} />
            <ThemeToggle />
            {profile && <ProfileSwitcher profile={profile} />}
          </div>
        </div>
      </header>
      <SearchDialog
        open={isSearchOpen}
        onClose={closeSearch}
        profile={profile}
      />
    </>
  );
}
