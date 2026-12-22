import { redirect } from 'react-router';
import { COOKIE_INFO_VERSION, cookieInfoClosed } from '~/_utils/cookies';
import type { Route } from './+types/cookie-banner';

/**
 * Closes the message about cookies for those without JavaScript: sets the
 * cookie and sends them back to the page they were on.
 */
export async function action({ request }: Route.ActionArgs) {
  let back = '/';
  try {
    // Only the path, with a single slash first, so the redirect never leaves
    // the site.
    const referrer = new URL(request.headers.get('referer') ?? '');
    back = referrer.pathname.replace(/^\/+/, '/') + referrer.search;
  } catch {
    // No referrer, or not a URL
  }

  return redirect(back, {
    headers: {
      'Set-Cookie': await cookieInfoClosed.serialize(COOKIE_INFO_VERSION),
    },
  });
}
