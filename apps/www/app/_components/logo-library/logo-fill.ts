import {
  type LogoFill,
  type LogoMeta,
  logoFillVariable,
} from '@digdir/digdir-design/logos';
import type { CSSProperties } from 'react';
import { viewBoxSize } from '~/_utils/svg-export';

/**
 * Inline style for the element around a logo: its width in viewBox units, so
 * the CSS can show every logo at the same scale, and the fill when one is
 * chosen.
 */
export const logoStyle = (logo: LogoMeta, fill: LogoFill | null) =>
  ({
    '--logo-width': viewBoxSize(logo.viewBox)?.width,
    ...(fill && { [logoFillVariable]: fill.value }),
  }) as CSSProperties;

/**
 * The colour scheme to show a logo on. Logos are drawn for light backgrounds,
 * so only a light fill, such as white, gets a dark one.
 */
export const previewScheme = (fill: LogoFill | null) => {
  if (!fill) return 'light';
  const [red, green, blue] = [1, 3, 5].map((index) =>
    Number.parseInt(fill.value.slice(index, index + 2), 16),
  );
  return (red * 299 + green * 587 + blue * 114) / 1000 > 160 ? 'dark' : 'light';
};
