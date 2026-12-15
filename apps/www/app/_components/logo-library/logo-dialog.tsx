import {
  Dialog,
  Field,
  Heading,
  Label,
  Paragraph,
  Select,
  ValidationMessage,
} from '@digdir/designsystemet-react';
import {
  type LogoLibrary,
  type LogoMeta,
  logoFillAttribute,
  resolveLogoFill,
} from '@digdir/digdir-design/logos';
import cl from 'clsx/lite';
import { useState } from 'react';
import { CodeBlock } from '../code-block/code-block';
import {
  copyIllustrationImage,
  type DownloadFormat,
  downloadIllustration,
} from '../illustration-library/download-illustration';
import {
  type CopyFormat,
  CopyMenu,
  DownloadMenu,
  useCopiedFlag,
} from '../illustration-library/illustration-dialog';
import shared from '../illustration-library/illustration-library.module.css';
import { logoProps, previewScheme } from './logo-fill';
import classes from './logo-library.module.css';

interface LogoDialogProps {
  item: LogoMeta | null;
  library: LogoLibrary;
  /** Fill chosen in the gallery; the dialog starts with it. */
  fillName?: string | null;
  onClose: () => void;
}

/**
 * Details for one logo: fill colour, a preview with copy (SVG markup or PNG
 * image) and download, plus the code snippets.
 */
export const LogoDialog = ({
  item,
  library,
  fillName = null,
  onClose,
}: LogoDialogProps) => (
  <Dialog
    open={item !== null}
    onClose={onClose}
    closedby='any'
    closeButton='Lukk'
    className={shared.dialog}
  >
    {/* Keyed so the state starts fresh for each logo. */}
    {item && (
      <LogoDialogContent
        key={item.name}
        item={item}
        library={library}
        initialFillName={fillName}
      />
    )}
  </Dialog>
);

const LogoDialogContent = ({
  item,
  library,
  initialFillName,
}: {
  item: LogoMeta;
  library: LogoLibrary;
  initialFillName: string | null;
}) => {
  const [exportError, setExportError] = useState<string | null>(null);
  const [copied, setCopied] = useCopiedFlag<true>();
  const [fillName, setFillName] = useState(initialFillName);
  const fill = library.fills.find((option) => option.name === fillName) ?? null;

  const svg = library.svgs[item.exportName] ?? '';
  /** The logo as a standalone SVG, in the chosen colour. */
  const exported = resolveLogoFill(svg, fill?.value);

  const importSnippet = [
    // The CSS is only needed for the fill attribute.
    ...(fill
      ? [`import '@digdir/digdir-design/${library.profile}/logos/css';`]
      : []),
    `import { ${item.exportName} } from '@digdir/digdir-design/${library.profile}/logos/svg';`,
    '',
    `element.innerHTML = ${item.exportName};`,
  ].join('\n');
  const fillSnippet = `<span ${logoFillAttribute}="${fill?.name}"></span>`;

  const copy = async (format: CopyFormat) => {
    setExportError(null);
    try {
      if (format === 'image') {
        await copyIllustrationImage(exported, item.viewBox);
      } else {
        await navigator.clipboard.writeText(exported);
      }
      setCopied(true);
    } catch (error) {
      setCopied(null);
      setExportError(
        error instanceof Error ? error.message : 'Kopieringen feilet.',
      );
    }
  };

  const download = async (format: DownloadFormat) => {
    setExportError(null);
    try {
      await downloadIllustration({
        svg: exported,
        viewBox: item.viewBox,
        fileName: fill ? `${item.name}-${fill.name}` : item.name,
        format,
      });
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : 'Nedlastingen feilet.',
      );
    }
  };

  return (
    <>
      <Dialog.Block>
        <Heading level={2} data-size='sm'>
          {item.title}
        </Heading>
      </Dialog.Block>

      {library.fills.length > 0 && (
        <Dialog.Block>
          <Field className={classes.fill}>
            <Label>Farge</Label>
            <Select
              data-size='sm'
              value={fillName ?? ''}
              onChange={(event) => setFillName(event.target.value || null)}
            >
              <Select.Option value=''>Original</Select.Option>
              {library.fills.map((option) => (
                <Select.Option key={option.name} value={option.name}>
                  {option.label}
                </Select.Option>
              ))}
            </Select>
          </Field>
        </Dialog.Block>
      )}

      <span className='ds-sr-only' aria-live='polite' aria-atomic='true'>
        {copied ? 'Kopiert til utklippstavlen' : ''}
      </span>

      <Dialog.Block className={cl(shared.previews, shared.previewsSingle)}>
        <section
          className={shared.preview}
          data-color-scheme={previewScheme(fill)}
          aria-label={item.title}
        >
          <div
            className={cl(shared.previewImage, classes.previewImage)}
            {...logoProps(item, fill)}
            role='img'
            aria-label={
              fill ? `${item.title}, ${fill.label.toLowerCase()}` : item.title
            }
            // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG strings are generated from our own repo at build time
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <div className={shared.previewActions}>
            <CopyMenu onSelect={copy} copied={copied === true} />
            <DownloadMenu onSelect={download} />
          </div>
        </section>
        {exportError && (
          <ValidationMessage className={shared.exportError}>
            {exportError}
          </ValidationMessage>
        )}
      </Dialog.Block>

      <Dialog.Block>
        <Heading level={3} data-size='2xs'>
          Bruk i kode
        </Heading>
        <CodeBlock language='js' className={shared.code}>
          {importSnippet}
        </CodeBlock>
        {fill && (
          <>
            <Paragraph className={shared.codeNote}>
              Fargen velger du med et attributt på SVG-en eller elementet rundt:
            </Paragraph>
            <CodeBlock language='html' className={shared.code}>
              {fillSnippet}
            </CodeBlock>
          </>
        )}
      </Dialog.Block>
    </>
  );
};
