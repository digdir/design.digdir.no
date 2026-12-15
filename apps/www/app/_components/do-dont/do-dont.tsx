import { Paragraph } from '@digdir/designsystemet-react';
import {
  CheckmarkCircleFillIcon,
  XMarkOctagonFillIcon,
} from '@navikt/aksel-icons';
import type { ReactNode } from 'react';
import classes from './do-dont.module.css';

type DoDontProps = {
  variant: 'do' | 'dont';
  /** Image showing the example. */
  src: string;
  alt: string;
  /** Text shown under the example. */
  children?: ReactNode;
};

/** An example of what to do, or what to avoid. */
export const DoDont = ({ variant, src, alt, children }: DoDontProps) => {
  const isDo = variant === 'do';
  const Icon = isDo ? CheckmarkCircleFillIcon : XMarkOctagonFillIcon;

  return (
    <figure className={classes.dodont}>
      <div className={classes.header} data-color={isDo ? 'success' : 'danger'}>
        <Icon aria-hidden='true' />
        <Paragraph>{isDo ? 'Gjør slik:' : 'Unngå dette:'}</Paragraph>
      </div>
      <img className={classes.image} src={src} alt={alt} />
      {children && (
        <figcaption className={classes.footer}>{children}</figcaption>
      )}
    </figure>
  );
};

type DoDontRowProps = {
  /** `column` stacks the examples, each using the full width. */
  direction?: 'row' | 'column';
  children: ReactNode;
};

/** Lays out `DoDont`s side by side. */
export const DoDontRow = ({ direction = 'row', children }: DoDontRowProps) => (
  <div className={classes.row} data-direction={direction}>
    {children}
  </div>
);
