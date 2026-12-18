import { Button, Tooltip } from '@digdir/designsystemet-react';
import { MoonIcon, SunIcon } from '@navikt/aksel-icons';
import { useEffect, useState } from 'react';

type Scheme = 'light' | 'dark';

export function ThemeToggle() {
  const [scheme, setScheme] = useState<Scheme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const attr = document.documentElement.getAttribute('data-color-scheme');
    if (attr === 'light' || attr === 'dark') {
      setScheme(attr);
    } else {
      const prefersDark = window.matchMedia(
        '(prefers-color-scheme: dark)',
      ).matches;
      setScheme(prefersDark ? 'dark' : 'light');
    }
  }, []);

  const toggle = () => {
    const next: Scheme = scheme === 'dark' ? 'light' : 'dark';
    setScheme(next);
    const root = document.documentElement;
    // The whole page changes colour at once. Hover fades are switched off
    // meanwhile, or links and buttons would lag behind the rest.
    root.setAttribute('data-switching-scheme', '');
    root.setAttribute('data-color-scheme', next);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        root.removeAttribute('data-switching-scheme'),
      ),
    );
    try {
      localStorage.setItem('color-scheme', next);
    } catch {
      // ignore – persistence is best-effort
    }
  };

  // Until mounted, render as if in light mode so SSR and first client render
  // match (the no-flash script may already have set a different scheme).
  const isDark = mounted && scheme === 'dark';

  return (
    <Tooltip content='Bytt fargemodus'>
      <Button type='button' variant='tertiary' onClick={toggle}>
        {isDark ? (
          <SunIcon aria-hidden='true' />
        ) : (
          <MoonIcon aria-hidden='true' />
        )}
        {/* The mode a click switches to, not the current one. The header
            hides the text on small screens. */}
        <span>{isDark ? 'Lys' : 'Mørk'}</span>
      </Button>
    </Tooltip>
  );
}
