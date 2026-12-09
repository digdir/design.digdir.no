import cl from 'clsx/lite';
import classes from './logo.module.css';

type LogoProps = {
  /** Show only the "D" on small screens. */
  compact?: boolean;
  className?: string;
};

/** The design.digdir.no logo, in the colour of the text around it. */
export const Logo = ({ compact, className }: LogoProps) => (
  <span
    className={cl(classes.logo, compact && classes.compact, className)}
    role='img'
    aria-label='design.digdir.no'
  />
);
