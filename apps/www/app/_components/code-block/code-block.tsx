import cl from 'clsx/lite';
import { CopyButton } from '../copy-button/copy-button';
import classes from './code-block.module.css';

type CodeBlockProps = {
  /** The code to show and copy. */
  children: string;
  /** Language for syntax highlighting, e.g. `tsx` or `html`. */
  language?: string;
  className?: string;
};

/** Code with a bar on top that holds the copy button. Always dark. */
export const CodeBlock = ({
  children,
  language,
  className,
}: CodeBlockProps) => (
  <div className={cl(classes.codeBlock, className)} data-color-scheme='dark'>
    <div className={classes.toolbar}>
      <CopyButton
        text={children.trimEnd()}
        className={classes.copy}
        variant='tertiary'
        data-color='neutral'
      >
        Kopier
      </CopyButton>
    </div>
    <pre className={classes.code} data-language={language}>
      <code className={language && `language-${language}`}>{children}</code>
    </pre>
  </div>
);
