import {
  type Language,
  LOGO_ALT,
  LOGO_HEIGHT,
  LOGO_WIDTH,
  type Office,
  POSTAL_ADDRESS,
  WEBSITE,
} from './signature-config';

/** Everything the signature says, except how to reach the logo. */
export type SignatureData = {
  name: string;
  role: string;
  phone: string;
  office: Office;
  /** One block is rendered per language, in the order given. */
  languages: Language[];
};

export type SignatureInput = SignatureData & {
  /**
   * `src` for the logo. The preview passes a root-relative path; the copy
   * passes the production URL, since a relative one cannot resolve in a mail client.
   */
  logoSrc: string;
  /**
   * Fill empty fields with example text. On for the preview, so it reads well
   * before the form is filled in; off for the copy, where empty fields are left out.
   */
  placeholders?: boolean;
};

/* Mail clients only have system fonts – Arial is the profile's fallback there. */
const FONT_STACK = 'Arial, Helvetica, sans-serif';
const TEXT_COLOR = '#1E2B3C';
const LINK_COLOR = '#C2132C';
const RULE_COLOR = '#D3D9E1';

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const line = `margin:0;font-family:${FONT_STACK};font-size:14px;line-height:20px;color:${TEXT_COLOR};`;
/** Closes a group – the blank line the format calls for. */
const gap = 'margin:0 0 20px;';

/** Norwegian numbers are grouped XX XX XX XX. Anything else is kept as typed. */
const formatPhone = (phone: string) => {
  const match = phone.replace(/\s/g, '').match(/^(\+47|0047)?(\d{0,8})$/);
  if (!match) return phone.trim();

  const digits = match[2].replace(/(\d{2})(?=\d)/g, '$1 ');
  return match[1] ? `+47 ${digits}`.trim() : digits;
};

type Line = { text: string; style?: 'strong' | 'em' };

/** The lines of one language block, grouped the way they are spaced. */
const buildLanguageGroups = (
  language: Language,
  { name, role, phone, office }: SignatureData,
  placeholders: boolean,
): Line[][] => {
  const or = (value: string, fallback: string) =>
    value.trim() || (placeholders ? fallback : '');
  const number = or(formatPhone(phone), 'XX XX XX XX');

  const groups: Line[][] = [
    [{ text: language.greeting }],
    [
      { text: or(name, 'Navn Navnesen'), style: 'strong' },
      { text: or(role, 'stilling'), style: 'em' },
    ],
    [{ text: number && `${language.phoneLabel}: ${number}` }],
    [{ text: office.address }],
  ];

  return groups
    .map((group) => group.filter(({ text }) => text))
    .filter((group) => group.length > 0);
};

const lineHtml = ({ text, style }: Line) => {
  const html = escapeHtml(text);
  if (style === 'strong')
    return `<strong style="font-weight:bold;">${html}</strong>`;
  if (style === 'em') return `<em style="font-style:italic;">${html}</em>`;
  return html;
};

const buildLanguageBlock = (
  language: Language,
  data: SignatureData,
  placeholders: boolean,
) => {
  const paragraphs = buildLanguageGroups(language, data, placeholders)
    .flatMap((group) =>
      group.map(
        (item, index) =>
          `<p style="${line}${index === group.length - 1 ? gap : ''}">${lineHtml(item)}</p>`,
      ),
    )
    .join('\n  ');

  return `<div lang="${language.htmlLang}" style="${line}">
  ${paragraphs}
</div>`;
};

export const buildSignatureHtml = (input: SignatureInput): string => {
  const separator = `<div style="border-top:1px solid ${RULE_COLOR};margin:0 0 20px;font-size:0;line-height:0;">&nbsp;</div>`;

  const blocks = input.languages
    .map((language) =>
      buildLanguageBlock(language, input, input.placeholders ?? false),
    )
    .join(`\n  ${separator}\n  `);

  return `<div style="${line}">
  ${blocks}
  <img src="${input.logoSrc}" alt="${LOGO_ALT}" width="${LOGO_WIDTH}" height="${LOGO_HEIGHT}" style="display:block;border:0;margin:0 0 20px;width:${LOGO_WIDTH}px;height:${LOGO_HEIGHT}px;" />
  <p style="${line}">${escapeHtml(POSTAL_ADDRESS)}</p>
  <p style="${line}"><a href="${WEBSITE.href}" style="font-family:${FONT_STACK};color:${LINK_COLOR};text-decoration:underline;">${escapeHtml(WEBSITE.label)}</a></p>
</div>`;
};

/** Plain-text flavour, for clients and paste targets that reject HTML. */
export const buildSignatureText = (input: SignatureData): string =>
  [
    ...input.languages.map((language) =>
      buildLanguageGroups(language, input, false)
        .map((group) => group.map(({ text }) => text).join('\n'))
        .join('\n\n'),
    ),
    [POSTAL_ADDRESS, WEBSITE.href].join('\n'),
  ].join('\n\n');
