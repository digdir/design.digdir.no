import { setTooltipElement } from '@digdir/designsystemet-web';

/**
 * Gives Designsystemet's tooltip the profile's hashed class name. It keeps
 * the plain name too, so it is styled by both `css` and `css/global`.
 */
export const setTooltipClass = (className: string) => {
  if (typeof document === 'undefined') return;
  const tooltip = document.createElement('div');
  tooltip.className = `ds-tooltip ${className}`;
  setTooltipElement(tooltip);
};
