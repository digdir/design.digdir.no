import { Button, Link, Paragraph } from '@digdir/designsystemet-react';
import { InformationSquareIcon, XMarkIcon } from '@navikt/aksel-icons';
import { type FormEvent, useEffect, useState } from 'react';
import { Link as RRLink } from 'react-router';
import { COOKIE_INFO_VERSION, cookieInfoClosed } from '~/_utils/cookies';
import classes from './cookie-banner.module.css';

/**
 * The pages are prerendered, so the message is always in the HTML. This hides
 * it before the first paint for those who have closed it.
 */
const hideIfClosedScript = `(function(){try{var m=document.cookie.match(/(?:^|; )${cookieInfoClosed.name}=([^;]+)/);if(m&&JSON.parse(atob(decodeURIComponent(m[1])))===${JSON.stringify(COOKIE_INFO_VERSION)})document.currentScript.previousElementSibling.hidden=true}catch(e){}})()`;

/**
 * Tells that the site stores necessary cookies. The site has no optional ones,
 * so there is nothing to consent to. See the pattern:
 * https://designsystemet.no/no/patterns/consent-banner
 */
export function CookieBanner() {
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    cookieInfoClosed
      .parse(document.cookie)
      .then((version) => setClosed(version === COOKIE_INFO_VERSION));
  }, []);

  /* Without JavaScript the form is sent to `/api/informasjonskapsler`. */
  const close = async (event: FormEvent) => {
    event.preventDefault();
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not in all browsers we support
    document.cookie = await cookieInfoClosed.serialize(COOKIE_INFO_VERSION);
    setClosed(true);
  };

  if (closed) return null;

  return (
    <>
      <section
        aria-label='Informasjonskapsler'
        className={classes.banner}
        data-color='info'
        /* The script below may have set `hidden` before hydration */
        suppressHydrationWarning
      >
        <div className={classes.container}>
          <InformationSquareIcon aria-hidden='true' className={classes.icon} />
          <Paragraph className={classes.text}>
            <Link asChild>
              <RRLink to='/informasjonskapsler'>
                Vi lagrer nødvendige informasjonskapsler
              </RRLink>
            </Link>{' '}
            som gjør at nettsiden fungerer og er trygg.
          </Paragraph>
          <form
            method='post'
            action='/api/informasjonskapsler'
            onSubmit={close}
          >
            <Button
              type='submit'
              variant='tertiary'
              icon
              aria-label='Lukk meldingen om informasjonskapsler'
            >
              <XMarkIcon aria-hidden='true' />
            </Button>
          </form>
        </div>
      </section>
      <script
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static script built from constants
        dangerouslySetInnerHTML={{ __html: hideIfClosedScript }}
      />
    </>
  );
}
