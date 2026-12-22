import {
  index,
  layout,
  prefix,
  type RouteConfig,
  route,
} from '@react-router/dev/routes';
import { getSitePagePaths } from './_utils/files.server';

export default [
  route('/api/search', 'routes/search.ts', { id: 'api-search' }),
  route('/kontakt', 'routes/kontakt.ts', { id: 'kontakt' }),
  route('/api/informasjonskapsler', 'routes/cookie-banner.ts', {
    id: 'api-cookie-banner',
  }),
  route('/llms.txt', 'routes/llms.ts', { id: 'llms' }),
  layout('layouts/root/layout.tsx', [
    // "/" – choose a profile
    index('routes/home/home.tsx'),
    // "/<path>" – the site's own MDX pages, which belong to no profile
    layout('layouts/site/layout.tsx', [
      ...getSitePagePaths().map((path) =>
        route(path, 'routes/site/page.tsx', { id: `site${path}` }),
      ),
      route('*', 'routes/not-found.tsx', { id: 'not-found' }),
    ]),
    ...prefix(':profile', [
      layout('layouts/profile/layout.tsx', [
        // "/:profile" – that profile's docs index
        index('routes/profile/profile.tsx'),
        // "/:profile/*" – a single MDX docs page
        route('*', 'routes/profile/page.tsx', { id: 'profile-page' }),
      ]),
    ]),
  ]),
] satisfies RouteConfig;
