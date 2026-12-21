import {
  Alert,
  Badge,
  Card,
  CardBlock,
  type CardProps,
  Details,
  DetailsContent,
  DetailsSummary,
  Divider,
  Heading,
  type HeadingProps,
  Link,
  type LinkProps,
  ListOrdered,
  type ListOrderedProps,
  ListUnordered,
  type ListUnorderedProps,
  Paragraph,
  type ParagraphProps,
  Table,
  TableBody,
  TableCell,
  TableFoot,
  TableHead,
  TableHeaderCell,
  type TableProps,
  TableRow,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from '@digdir/designsystemet-react';
import cl from 'clsx/lite';
import { getMDXComponent } from 'mdx-bundler/dist/client';
import { type ComponentType, type JSX, useMemo } from 'react';
import { Link as RRLink } from 'react-router';
import { CodeBlock } from '../code-block/code-block';
import { ColorCard, ColorCards } from '../color-card/color-card';
import { ColorScale } from '../color-scale/color-scale';
import {
  ColorPreview,
  ComponentPreview,
} from '../component-preview/component-preview';
import { DoDont, DoDontRow } from '../do-dont/do-dont';
import { DownloadLink } from '../download-link/download-link';
import { EmailSignatureGenerator } from '../email-signature-generator/email-signatur-generator';
import ExpandableImage from '../expandable-image/expandable-image';
import { IllustrationLibrary } from '../illustration-library/illustration-library';
import { ImageGenerator } from '../image-generator/image-generator';
import { Kitchensink } from '../kitchensink/kitchensink';
import { LogoLibrary } from '../logo-library/logo-library';
import SvgEmbed from '../svg-embed/svg-embed';
import { ThemeColors } from '../theme-colors/theme-colors';
import classes from './mdx-components.module.css';

/** Use a client-side router link for internal paths, a plain anchor otherwise. */
const SmartLink = ({ href = '', children, ...props }: LinkProps) => {
  const isExternal =
    /^(https?:)?\/\//.test(href) ||
    href.startsWith('#') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    // A file on the site, like `/skills/digdir-tekst/SKILL.md`, is not a route.
    /\.[a-z0-9]+$/i.test(href.split(/[?#]/)[0]);

  return (
    <Link {...props} asChild>
      {isExternal ? (
        <a href={href}>{children}</a>
      ) : (
        // Resolve `../page` against the URL, not the route tree, so shared
        // pages can link to siblings under whichever profile they're shown in.
        <RRLink to={href} relative='path'>
          {children}
        </RRLink>
      )}
    </Link>
  );
};

// Cards in content look like the boxes on the profile front page.
const ContentCard = ({ className, ...props }: CardProps) => (
  <Card className={cl(classes.card, className)} {...props} />
);

const defaultComponents = {
  Alert,
  Badge,
  Card: ContentCard,
  CardBlock,
  ColorCard,
  ColorCards,
  ColorPreview,
  ColorScale,
  ComponentPreview,
  Details,
  DetailsContent,
  DetailsSummary,
  Divider,
  DoDont,
  DoDontRow,
  DownloadLink,
  EmailSignatureGenerator,
  Heading,
  IllustrationLibrary,
  ImageGenerator,
  Kitchensink,
  LogoLibrary,
  Tabs,
  TabsList,
  TabsTab,
  TabsPanel,
  SvgEmbed,
  ThemeColors,
  h1: (props: HeadingProps) => (
    <Heading className={classes.heading} level={1} data-size='xl' {...props} />
  ),
  h2: (props: HeadingProps) => (
    <Heading className={classes.heading} level={2} data-size='sm' {...props} />
  ),
  h3: (props: HeadingProps) => (
    <Heading className={classes.heading} level={3} data-size='xs' {...props} />
  ),
  h4: (props: HeadingProps) => (
    <Heading className={classes.heading} level={4} data-size='2xs' {...props} />
  ),
  h5: (props: HeadingProps) => (
    <Heading className={classes.heading} level={5} data-size='2xs' {...props} />
  ),
  h6: (props: HeadingProps) => (
    <Heading className={classes.heading} level={6} data-size='2xs' {...props} />
  ),
  p: (props: ParagraphProps) => <Paragraph {...props} />,
  ol: (props: ListOrderedProps) => <ListOrdered {...props} />,
  ul: (props: ListUnorderedProps) => <ListUnordered {...props} />,
  hr: (props: JSX.IntrinsicElements['hr']) => <Divider {...props} />,
  a: SmartLink,
  Link: SmartLink,
  pre: ({ children }: JSX.IntrinsicElements['pre']) => {
    // MDX wraps fenced code in <pre><code class="language-x">…</code></pre>.
    const codeProps =
      (children as { props?: { className?: string; children?: unknown } })
        ?.props ?? {};
    const language = (codeProps.className ?? '').replace('language-', '');
    return (
      <CodeBlock language={language || undefined}>
        {String(codeProps.children ?? '')}
      </CodeBlock>
    );
  },
  table: (props: TableProps) => (
    <div className={classes.tableWrapper}>
      <Table data-color='neutral' border zebra {...props} />
    </div>
  ),
  img: (props: JSX.IntrinsicElements['img']) => <ExpandableImage {...props} />,
  thead: TableHead,
  tbody: TableBody,
  tfoot: TableFoot,
  tr: TableRow,
  th: TableHeaderCell,
  td: TableCell,
};

export const MDXComponents = ({
  components,
  code,
}: {
  components?: Record<string, ComponentType<unknown>>;
  code?: string;
}) => {
  const Component = useMemo(() => {
    if (!code) return null;
    return getMDXComponent(code);
  }, [code]);

  if (!Component) {
    return <p>Could not load content.</p>;
  }

  return <Component components={{ ...defaultComponents, ...components }} />;
};
