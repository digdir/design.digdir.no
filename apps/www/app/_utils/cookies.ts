import { createCookie } from 'react-router';

/**
 * Bump this when the site starts to store something new, so the message about
 * cookies is shown again to those who have closed it.
 */
export const COOKIE_INFO_VERSION = '1';

/**
 * Remembers that the message about cookies is closed. Holds the version above.
 * Everything the site stores is listed in
 * `content/_site/informasjonskapsler.mdx`. Keep the name there in step.
 */
export const cookieInfoClosed = createCookie('design-digdir-consent', {
  maxAge: 31_536_000, // 1 year
  path: '/',
  httpOnly: false, // read in the browser, to hide the message
  secure: import.meta.env.PROD,
  sameSite: 'lax',
});
