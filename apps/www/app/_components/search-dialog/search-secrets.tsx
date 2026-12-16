import { Paragraph } from '@digdir/designsystemet-react';
import cl from 'clsx/lite';
import { type ComponentType, useState } from 'react';
import classes from './search-secrets.module.css';

/** A hidden result, shown when the query is exactly one of its words. */
type Secret = {
  words: string[];
  /** Read out by screen readers after the result count. */
  announce: string;
  Content: ComponentType;
};

const MEOWS = ['Mjau!', 'Purr …', 'Mjau mjau!'];

const Cat = () => {
  const [pets, setPets] = useState(0);

  return (
    <div className={classes.secret}>
      <button
        type='button'
        className={cl(classes.cat, 'ds-focus')}
        aria-label='Klapp katten'
        onClick={() => setPets((count) => count + 1)}
      >
        {/* A new key restarts the animation, which stops by itself */}
        <svg key={pets} viewBox='0 0 120 120' aria-hidden='true'>
          <path className={classes.tail} d='M84 100 C108 102 114 78 101 64' />
          <ellipse cx='60' cy='90' rx='27' ry='25' />
          <path className={classes.line} d='M52 100 v14 M68 100 v14' />
          <path d='M39 40 37 12 58 28Z M81 40 83 12 62 28Z' />
          <path
            className={classes.whiskers}
            d='M40 50 22 46 M40 55 22 58 M80 50 98 46 M80 55 98 58'
          />
          <circle cx='60' cy='46' r='23' />
          <g className={classes.eyes}>
            <ellipse cx='51' cy='44' rx='3.5' ry='5' />
            <ellipse cx='69' cy='44' rx='3.5' ry='5' />
          </g>
          <path className={classes.nose} d='M57 52 h6 l-3 4Z' />
          <path
            className={classes.line}
            d='M60 56 q-4 5 -8 1 M60 56 q4 5 8 1'
          />
        </svg>
      </button>
      <Paragraph data-size='lg' aria-live='polite'>
        {MEOWS[pets % MEOWS.length]}
      </Paragraph>
    </div>
  );
};

const ComicSans = () => (
  <Paragraph data-size='lg' className={classes.comicSans}>
    Nei.
  </Paragraph>
);

const SECRETS: Secret[] = [
  {
    words: ['katt', 'katten', 'katter', 'pus', 'mjau'],
    announce: 'Mjau! Du fant en katt.',
    Content: Cat,
  },
  {
    words: ['comic sans', 'comic sans ms', 'comicsans'],
    announce: 'Nei.',
    Content: ComicSans,
  },
];

export const findSecret = (query: string) => {
  const word = query.trim().toLowerCase();
  return SECRETS.find((secret) => secret.words.includes(word));
};
