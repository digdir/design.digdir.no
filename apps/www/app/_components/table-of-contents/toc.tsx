import { Button, Link, Paragraph } from '@digdir/designsystemet-react';
import { PencilLineIcon } from '@navikt/aksel-icons';
import cl from 'clsx/lite';
import type { HTMLAttributes } from 'react';
import { useEffect, useId, useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import type { TableOfContentsItem } from '~/_utils/extract-toc';
import classes from './toc.module.css';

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
  const [activeItem, setActiveItem] = useState<string>('');
  const headingId = useId();

  const filteredItems = items.filter((item) => item.level <= level);

  const { profile } = useRouteLoaderData('profile-page');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveItem(entry.target.id);
          }
        });
      },
      { rootMargin: '0px 0px -60% 0px' },
    );

    const headingElements = filteredItems.map((item) =>
      document.getElementById(item.id),
    );

    headingElements.forEach((element) => {
      if (element) observer.observe(element);
    });

    return () => {
      headingElements.forEach((element) => {
        if (element) observer.unobserve(element);
      });
      observer.disconnect();
    };
  }, [filteredItems]);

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
                  aria-current={activeItem === item.id}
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
          <Link
            href='https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=D1aOAK8I7EygVrNUR1A5kV6NT7-Kiu1NlAcA0rTQlOlUNE9FQ0FESlRDWVY1QU5UOEFWSVZEQlhCSy4u'
            target='_blank'
          >
            <PencilLineIcon aria-hidden='true' />
            Ta kontakt
          </Link>
        </Button>
      </div>
      {children}
    </aside>
  );
};
