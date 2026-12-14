/**
 * Logos per profile, from the `@digdir/digdir-design` package. Memoises the
 * package's lazy loaders so the promises can be handed to React's `use()`.
 *
 * Safe to import on both client and server.
 */
import {
  type LogoLibrary,
  type LogoProfile,
  logoLoaders,
} from '@digdir/digdir-design/logos';

export type { LogoLibrary };

const cache = new Map<LogoProfile, Promise<LogoLibrary>>();

export const hasLogoLibrary = (profile?: string): profile is LogoProfile =>
  profile !== undefined && profile in logoLoaders;

/** Load (and memoise) a profile's logos. */
export const getLogoLibrary = (profile: LogoProfile): Promise<LogoLibrary> => {
  let promise = cache.get(profile);
  if (!promise) {
    promise = logoLoaders[profile]();
    cache.set(profile, promise);
  }
  return promise;
};
