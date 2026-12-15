import { Details, Heading, Paragraph } from '@digdir/designsystemet-react';
import cl from 'clsx/lite';
import type { ReactNode } from 'react';
import { CopyButton } from '../copy-button/copy-button';
import classes from './color-card.module.css';

interface ColorCardProps {
  /** Colour name shown as the card heading. */
  name: string;
  /** Hex value used for the swatch and the copy button. With or without `#`. */
  hex: string;
  /**
   * Other colour values, keyed by label, e.g.
   * `{ RGB: '194, 19, 44', 'PMS C': '1805 C' }`. Listed in insertion order,
   * behind a collapsible.
   */
  values?: Record<string, string>;
  /** List `values` directly instead of behind the collapsible. */
  expanded?: boolean;
  className?: string;
}

export const ColorCard = ({
  name,
  hex,
  values,
  expanded,
  className,
}: ColorCardProps) => {
  const code = `#${hex.replace(/^#/, '').toUpperCase()}`;
  const rows = Object.entries(values ?? {});
  const list = (
    <dl className={classes.values}>
      {rows.map(([label, value]) => (
        <Paragraph key={label} asChild>
          <div>
            <dt>{label}:</dt> <dd>{value}</dd>
          </div>
        </Paragraph>
      ))}
    </dl>
  );

  return (
    <div className={cl(classes.card, className)} data-color='neutral'>
      <div className={classes.swatch} style={{ background: code }} />
      <Heading level={3} data-size='xs'>
        {name}
      </Heading>
      <div className={classes.hex}>
        <Paragraph>HEX: {code}</Paragraph>
        <CopyButton
          text={code}
          icon
          variant='tertiary'
          data-color='neutral'
          className={classes.copy}
        >
          Kopier HEX for {name}
        </CopyButton>
      </div>
      {rows.length > 0 &&
        (expanded ? (
          list
        ) : (
          <Details className={classes.details}>
            <Details.Summary>Vis flere fargeverdier</Details.Summary>
            <Details.Content>{list}</Details.Content>
          </Details>
        ))}
    </div>
  );
};

/** Responsive grid for a row of `ColorCard`s. */
export const ColorCards = ({ children }: { children: ReactNode }) => (
  <div className={classes.grid}>{children}</div>
);
