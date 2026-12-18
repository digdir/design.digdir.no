import { Button, Link, Paragraph } from '@digdir/designsystemet-react';
import { PencilLineIcon } from '@navikt/aksel-icons';
import cl from 'clsx/lite';
import type { HTMLAttributes } from 'react';
import { useEffect, useId, useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import type { TableOfContentsItem } from '~/_utils/extract-toc';
import classes from './toc.module.css';

// Off for now: several items get marked at once. Set to true to bring the
// active state back once that is sorted out.
const HIGHLIGHT_VISIBLE_SECTIONS = false;

export type TableOfContentsProps = {
  items: TableOfContentsItem[];
  level?: number;
} & HTMLAttributes<HTMLDivElement>;

export const TableOfContents = ({
  children,
  items,
  level = 2,
  className,
  ...props
}: TableOfContentsProps) => {
  const [visibleIds, setVisibleIds] = useState<string[]>([]);
  const headingId = useId();

  const filteredItems = items.filter((item) => item.level <= level);

  const { profile } = useRouteLoaderData('profile-page');

  // Like MDN: highlight every section that is on screen. A section runs from
  // its heading to the next heading in the list, or to the end of the page.
  useEffect(() => {
    if (!HIGHLIGHT_VISIBLE_SECTIONS) return;

    const headings = items
      .filter((item) => item.level <= level)
      .map((item) => document.getElementById(item.id))
      .filter((element) => element !== null);
    if (!headings.length) return;

    const main = document.querySelector('main');
    let frame = 0;

    const update = () => {
      frame = 0;
      // Where a heading lands when you jump to it, just below the header.
      const top = parseFloat(getComputedStyle(headings[0]).scrollMarginTop);
      const bottom = window.innerHeight;
      const tops = headings.map(
        (heading) => heading.getBoundingClientRect().top,
      );
      const end = main?.getBoundingClientRect().bottom ?? Infinity;

      const visible = headings
        .filter((_, index) => {
          const sectionEnd = tops[index + 1] ?? end;
          return tops[index] < bottom && sectionEnd > top + 1;
        })
        .map((heading) => heading.id);

      setVisibleIds((previous) =>
        previous.join() === visible.join() ? previous : visible,
      );
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Images and tools that load late move the headings without a scroll.
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.body);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      resizeObserver.disconnect();
    };
  }, [items, level]);

  return (
    <aside
      data-color='neutral'
      data-toc
      className={cl(classes['table-of-contents'], className)}
      {...props}
    >
      {filteredItems.length > 1 && (
        <nav aria-labelledby={headingId}>
          <h2 id={headingId}>På denne siden</h2>
          <ol>
            {filteredItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={`#${item.id}`}
                  data-level={item.level}
                  data-visible={visibleIds.includes(item.id)}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className={classes.feedback} data-color={profile?.mainColor}>
        <Paragraph>
          Har du spørsmål eller tilbakemeldinger?
          <br />
          Ta kontakt via Microsoft Forms.
        </Paragraph>
        <Button asChild variant='secondary' data-color='neutral'>
          <Link href='/kontakt' target='_blank'>
            <PencilLineIcon aria-hidden='true' />
            Ta kontakt
          </Link>
        </Button>
      </div>
      {children}
    </aside>
  );
};
