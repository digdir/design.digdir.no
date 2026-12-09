/**
 * Identities are the top-level sections of the site (shown as cards on the
 * landing page). Each identity owns a folder under `app/content/<slug>/`
 * containing its `.mdx` docs pages, and maps to a Designsystemet theme built
 * into `designsystemet/css/<theme>.css`.
 *
 * This module is safe to import on both the client and the server – it must not
 * pull in any Node-only APIs.
 */
/** How an identity's card on the landing page looks. */
export type ProfileCard = {
  /** Card background colour. */
  color: string;
};

export type Profile = {
  /** Folder name under `app/content/` and the `:profile` route param. */
  slug: string;
  /** Display name shown in the chooser and sidebar. */
  name: string;
  /** Short blurb, shown on the card and on the profile's front page. */
  description: string;
  /** Brand colour, shown as a dot next to the name in the profile switcher. */
  color: string;
  /** The identity's card on the landing page. */
  card: ProfileCard;
  /**
   * The theme's *main* colour, given as a Designsystemet `data-color` value.
   * Setting `data-color={mainColor}` on a subtree lets it use the unnamed
   * `--ds-color-*` variables instead of hard-coding a colour name like
   * `--ds-color-brand1-*`, so each profile can name its main colour whatever it
   * likes. `neutral` is the only colour every theme is guaranteed to have.
   */
  mainColor: string;
  /**
   * Designsystemet theme this identity maps to. A matching
   * `designsystemet/css/<theme>.css` should exist (run `pnpm tokens`).
   */
  theme: string;
  /** Set to `false` when the identity has no dark mode. */
  darkMode?: boolean;
};

export const profiles: Profile[] = [
  {
    slug: 'digdir',
    name: 'Digdir',
    description:
      'Hovedprofilen for Digdir, brukt på alt direktoratet selv står bak.',
    color: '#E2444E',
    card: { color: '#FFDDDD' },
    mainColor: 'brand1',
    theme: 'digdir',
  },
  {
    slug: 'uutilsynet',
    name: 'uutilsynet',
    description:
      'Tilsynet som passer på at digitale løsninger kan brukes av alle.',
    color: '#C33DA7',
    card: { color: '#FFE3F7' },
    mainColor: 'brand1',
    theme: 'uutilsynet',
  },
  {
    slug: 'norge-no',
    name: 'Norge.no',
    description:
      'Veiviseren til digitale tjenester fra stat og kommune i Norge.',
    color: '#00914C',
    card: { color: '#D1F0D3' },
    mainColor: 'brand1',
    theme: 'norge-no-private',
  },
  {
    slug: 'dodsfall-og-arv',
    name: 'Dødsfall og arv',
    description:
      'Tjenester som gjør det praktiske enklere for etterlatte etter et dødsfall.',
    color: '#C88B50',
    card: { color: '#FEE7D2' },
    mainColor: 'brand1',
    theme: 'dodsfall-og-arv',
  },
  {
    slug: 'altinn',
    name: 'Altinn',
    description:
      'Plattformen der innbyggere og virksomheter løser oppgaver med det offentlige digitalt.',
    color: '#2B7FDA',
    card: { color: '#E2E8FF' },
    mainColor: 'brand1',
    theme: 'altinn',
  },
  {
    slug: 'ki-norge',
    name: 'KI Norge',
    description:
      'Nasjonal satsing som hjelper virksomheter å ta i bruk kunstig intelligens trygt og ansvarlig.',
    color: '#C55D6B',
    card: { color: '#FFDFE6' },
    mainColor: 'brand1',
    theme: 'ki-norge',
    darkMode: false,
  },
];

export const profileSlugs = profiles.map((profile) => profile.slug);

export const getProfile = (slug?: string): Profile | undefined =>
  profiles.find((profile) => profile.slug === slug);
