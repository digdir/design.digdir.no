import * as icons from '@navikt/aksel-icons';
import { type ComponentType, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

/**
 * SVG markup for an Aksel icon, by name (`Palette` or `PaletteIcon`).
 * Done on the server, so the browser doesn't need the whole icon library.
 * See https://aksel.nav.no/ikoner for the names.
 */
export const renderIcon = (name?: string): string | undefined => {
  if (!name) return undefined;

  const Icon = (
    icons as Record<string, ComponentType<{ 'aria-hidden': true }>>
  )[name.endsWith('Icon') ? name : `${name}Icon`];
  if (!Icon) {
    console.warn(`Unknown icon in frontmatter: ${name}`);
    return undefined;
  }

  return renderToStaticMarkup(createElement(Icon, { 'aria-hidden': true }));
};
