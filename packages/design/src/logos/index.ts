/**
 * Shared types and runtime helpers for the logos. The build script copies this
 * file into `generated/logos/index.ts` and appends the generated profile list
 * and loaders, so it ships as `@digdir/digdir-design/logos`.
 */

/**
 * Attribute that fills the whole logo with one colour. Takes the name of one
 * of the profile's `fills`, e.g. `white`. Set it on the SVG or an element
 * around it. Without it the logo has its own colours. Needs the logo CSS.
 */
export const logoFillAttribute = 'data-dd-logo-fill';

/** One logo, from its file in `logos/<profile>/`. */
export type LogoMeta = {
  /** kebab-case id, from the file name. Also the name of the SVG file. */
  name: string;
  /** Named export in `@digdir/digdir-design/<profile>/logos/svg`. */
  exportName: string;
  /** The logo's name: its file name, as written. */
  title: string;
  viewBox?: string;
};

/** A colour the whole logo may be filled with, from `fills.json`. */
export type LogoFill = {
  /** kebab-case id. The value of the `logoFillAttribute`. */
  name: string;
  /** Human-readable name, e.g. "Hvit". */
  label: string;
  /** Hex colour. */
  value: string;
};

/** Shape of `@digdir/digdir-design/<profile>/logos/meta`. */
export type LogoProfileMeta = {
  profile: string;
  fills: LogoFill[];
  logos: LogoMeta[];
};

/** A profile's metadata together with its SVG strings, keyed by `exportName`. */
export type LogoLibrary = LogoProfileMeta & {
  svgs: Record<string, string>;
};

/** The private variable the attribute sets, with the drawn colour as fallback. */
const FILL_REFERENCE = /var\(--_dd-logo-fill,\s*([^()]*)\)/g;

/**
 * Resolve the fill in an SVG string to plain colours, e.g. for downloads:
 * the hex colour `fill` everywhere when given, otherwise the logo's own
 * colours.
 */
export const resolveLogoFill = (svg: string, fill?: string) =>
  svg.replace(FILL_REFERENCE, (_match, drawn: string) => fill ?? drawn.trim());

/** Combine a profile's `meta` and `svg` modules into one library. */
export const loadLogoLibrary = async (
  meta: Promise<LogoProfileMeta>,
  svg: Promise<object>,
): Promise<LogoLibrary> => {
  const [profileMeta, svgModule] = await Promise.all([meta, svg]);
  return {
    ...profileMeta,
    svgs: { ...svgModule } as Record<string, string>,
  };
};
