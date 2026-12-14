import {
  Alert,
  Chip,
  Field,
  Fieldset,
  Label,
  Paragraph,
  Search,
  Spinner,
} from '@digdir/designsystemet-react';
import type { LogoMeta, LogoProfile } from '@digdir/digdir-design/logos';
import cl from 'clsx/lite';
import { Suspense, use, useState } from 'react';
import { useParams } from 'react-router';
import {
  getLogoLibrary,
  hasLogoLibrary,
  type LogoLibrary as LogoLibraryData,
} from '~/_config/logos';
import shared from '../illustration-library/illustration-library.module.css';
import { LogoDialog } from './logo-dialog';
import { logoStyle, previewScheme } from './logo-fill';
import classes from './logo-library.module.css';

interface LogoLibraryProps {
  /**
   * Profile whose logos to show. Defaults to the profile of the page the
   * component is rendered on.
   */
  profile?: string;
  className?: string;
}

/** Gallery of a profile's logos, in their own colours or one fill colour. */
export const LogoLibrary = ({
  profile: profileProp,
  className,
}: LogoLibraryProps) => {
  const params = useParams();
  const profile = profileProp ?? params.profile;

  if (!hasLogoLibrary(profile)) {
    return (
      <Alert data-color='info' className={className}>
        Det finnes ingen logoer for denne profilen enda.
      </Alert>
    );
  }

  return (
    <div className={cl(classes.library, 'u-wide', className)}>
      <Suspense
        fallback={
          <div className={shared.loading}>
            <Spinner aria-label='Laster logoer' />
          </div>
        }
      >
        <Gallery profile={profile} />
      </Suspense>
    </div>
  );
};

/** Chip label for the logos' own colours. */
const ORIGINAL_LABEL = 'Original';

const Gallery = ({ profile }: { profile: LogoProfile }) => {
  const library: LogoLibraryData = use(getLogoLibrary(profile));
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<LogoMeta | null>(null);
  /** Name of the fill to show every logo in; null = their own colours. */
  const [fillName, setFillName] = useState<string | null>(null);
  const fill = library.fills.find((item) => item.name === fillName) ?? null;

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? library.logos.filter((logo) =>
        `${logo.title} ${logo.name}`.toLowerCase().includes(normalized),
      )
    : library.logos;

  const total = library.logos.length;
  const countText = normalized
    ? `Viser ${filtered.length} av ${total} logoer`
    : `${total} logoer`;

  return (
    <>
      <div className={shared.filters}>
        <Field>
          <Label>Søk i logoer</Label>
          <Search>
            <Search.Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete='off'
            />
            <Search.Clear onClick={() => setQuery('')} />
          </Search>
        </Field>

        {library.fills.length > 0 && (
          <Fieldset data-color='neutral'>
            <Fieldset.Legend>Farge</Fieldset.Legend>
            <div className={shared.chips}>
              {[null, ...library.fills].map((item) => (
                <Chip.Radio
                  data-size='md'
                  key={item?.name ?? ORIGINAL_LABEL}
                  name='logo-fill'
                  value={item?.name ?? ''}
                  checked={fillName === (item?.name ?? null)}
                  onChange={() => setFillName(item?.name ?? null)}
                >
                  {item?.label ?? ORIGINAL_LABEL}
                </Chip.Radio>
              ))}
            </div>
          </Fieldset>
        )}
      </div>

      <section
        className={shared.results}
        aria-label='Logoer'
        data-color-scheme='light'
      >
        <Paragraph
          className={shared.count}
          aria-live='polite'
          aria-atomic='true'
        >
          {countText}
        </Paragraph>

        {filtered.length === 0 ? (
          <Paragraph className={shared.empty}>
            Ingen logoer passer til søket. Prøv et annet ord.
          </Paragraph>
        ) : (
          <ul className={classes.grid}>
            {filtered.map((logo) => (
              <li key={logo.name}>
                <button
                  type='button'
                  className={cl(shared.tile, 'ds-focus')}
                  aria-haspopup='dialog'
                  onClick={() => setSelected(logo)}
                >
                  <span
                    className={classes.tilePreview}
                    data-color-scheme={previewScheme(fill)}
                    style={logoStyle(logo, fill)}
                    aria-hidden='true'
                    // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG strings are generated from our own repo at build time
                    dangerouslySetInnerHTML={{
                      __html: library.svgs[logo.exportName] ?? '',
                    }}
                  />
                  <span className={shared.tileTitle}>{logo.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <LogoDialog
        item={selected}
        library={library}
        fillName={fillName}
        onClose={() => setSelected(null)}
      />
    </>
  );
};

export default LogoLibrary;
