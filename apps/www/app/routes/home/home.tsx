import { Heading, Paragraph } from '@digdir/designsystemet-react';
import cl from 'clsx/lite';
import type { CSSProperties } from 'react';
import { Link as RRLink } from 'react-router';
import { ProfileIllustration } from '~/_components/profile-illustration/profile-illustration';
import { profiles } from '~/_config/profiles';
import { generateMetadata } from '~/_utils/metadata';
import classes from './home.module.css';

const description =
  'Her finner du logo, farger, typografi, komponenter og maler for Digdir og merkevarene våre.';

export const meta = () =>
  generateMetadata({ title: 'Designprofilene til Digdir', description });

export default function Home() {
  return (
    <div className={classes.page}>
      <div className={classes.intro}>
        <Heading level={1} data-size='lg'>
          Profilene <span className={classes.titleRest}>til Digdir</span>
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
                <ProfileIllustration
                  slug={profile.slug}
                  className={classes.illustration}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <Paragraph className={classes.help}>
        Usikker på hvilken profil du skal velge? Vi også ¯\_(ツ)_/¯
      </Paragraph>
    </div>
  );
}
