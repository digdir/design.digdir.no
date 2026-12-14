import { personSomGarMedSirkel } from '@digdir/digdir-design/digdir/illustrations/svg';
import { illustrationAttribute } from '@digdir/digdir-design/illustrations';
import type { ReactNode } from 'react';
// Profiles the package does not export yet – read from its build output.
import { toPersonerVedDatamaskin } from '~package/illustrations/altinn/svg.js';
import { personSomTroster } from '~package/illustrations/dodsfall-og-arv/svg.js';
import { laptop } from '~package/illustrations/ki-norge/svg.js';
import { dameHolderNettbrett } from '~package/illustrations/uutilsynet/images.js';

/** An SVG string from the package, with colour choices as `data-*` attributes. */
const inlineSvg = (
  svg: string,
  className?: string,
  attributes?: Record<`data-${string}`, string>,
) => (
  <span
    className={className}
    aria-hidden='true'
    {...attributes}
    // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG strings are generated from our own repo at build time
    dangerouslySetInnerHTML={{ __html: svg }}
  />
);

/** Artwork for each profile, keyed by profile slug. */
const illustrations: Partial<
  Record<string, (className?: string) => ReactNode>
> = {
  digdir: (className) =>
    inlineSvg(personSomGarMedSirkel, className, {
      [illustrationAttribute]: 'person-som-gar-med-sirkel',
      'data-sirkel': 'red',
    }),
  uutilsynet: (className) => (
    <img src={dameHolderNettbrett} alt='' className={className} />
  ),
  'ki-norge': (className) => inlineSvg(laptop, className),
  'dodsfall-og-arv': (className) => inlineSvg(personSomTroster, className),
  altinn: (className) => inlineSvg(toPersonerVedDatamaskin, className),
};

export type ProfileIllustrationProps = {
  /** The profile's slug. */
  slug: string;
  /**
   * Set on the image, or on the wrapper of an inlined SVG. The illustrations
   * are made for a light background.
   */
  className?: string;
};

/**
 * The decorative illustration that stands for a profile, as on its card on the
 * front page. Renders nothing for a profile without one.
 */
export const ProfileIllustration = ({
  slug,
  className,
}: ProfileIllustrationProps) => illustrations[slug]?.(className) ?? null;
