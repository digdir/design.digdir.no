import { Heading, Link, Paragraph } from '@digdir/designsystemet-react';
import { PersonSomGarMedSirkel } from '@digdir/digdir-design/digdir/illustrations/react';
import cl from 'clsx/lite';
import type { CSSProperties, ReactNode } from 'react';
import { Link as RRLink } from 'react-router';
import { profiles } from '~/_config/profiles';
import { generateMetadata } from '~/_utils/metadata';
// Profiles the package does not export yet – read from its build output.
import { ToPersonerVedDatamaskin } from '~package/illustrations/altinn/react/index.js';
import { PersonSomTroster } from '~package/illustrations/dodsfall-og-arv/react/index.js';
import { Laptop } from '~package/illustrations/ki-norge/react/index.js';
import { dameHolderNettbrett } from '~package/illustrations/uutilsynet/images.js';
import classes from './home.module.css';

const description =
  'Her finner du logo, farger, typografi, komponenter og maler for Digdir og merkevarene våre.';

export const meta = () =>
  generateMetadata({ title: 'Designprofilene til Digdir', description });

/**
 * Artwork for a profile's card, keyed by profile slug.
 */
const cardIllustrations: Partial<
  Record<string, (className: string) => ReactNode>
> = {
  digdir: (className) => (
    <PersonSomGarMedSirkel sirkel='red' aria-hidden className={className} />
  ),
  uutilsynet: (className) => (
    <img src={dameHolderNettbrett} alt='' className={className} />
  ),
  'ki-norge': (className) => <Laptop aria-hidden className={className} />,
  'dodsfall-og-arv': (className) => (
    <PersonSomTroster aria-hidden className={className} />
  ),
  altinn: (className) => (
    <ToPersonerVedDatamaskin aria-hidden className={className} />
  ),
};

export default function Home() {
  return (
    <div className={classes.page}>
      <div className={classes.intro}>
        <Heading level={1} data-size='lg'>
          Designprofilene <span className={classes.titleRest}>til Digdir</span>
        </Heading>
        <Paragraph data-size='lg'>{description}</Paragraph>
      </div>

      <Heading level={2} data-size='sm' className={classes.gridHeading}>
        Velg profil
      </Heading>
      <ul className={classes.grid}>
        {profiles.map((profile) => {
          const linkId = `profile-card-${profile.slug}`;
          return (
            <li key={profile.slug} className='ds-focus--within'>
              <div
                className={cl(classes.card)}
                style={{ '--card-color': profile.card.color } as CSSProperties}
                data-clickdelegatefor={linkId}
                data-color-scheme='light'
              >
                <Heading level={3} data-size='xs'>
                  <RRLink to={`/${profile.slug}`} id={linkId}>
                    {profile.name}
                  </RRLink>
                </Heading>
                <Paragraph>{profile.description}</Paragraph>
                {cardIllustrations[profile.slug]?.(classes.illustration)}
              </div>
            </li>
          );
        })}
      </ul>

      <Paragraph className={classes.help}>
        <Link asChild>
          <RRLink to='#' data-tooltip='Denne lenka funker ikke enda'>
            Usikker på hvilken du skal velge?
          </RRLink>
        </Link>
      </Paragraph>
    </div>
  );
}
