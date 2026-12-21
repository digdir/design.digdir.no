import { Heading, Link, Paragraph } from '@digdir/designsystemet-react';
import { Link as RRLink } from 'react-router';

/** What is shown at an address with no page, and no profile to show it in. */
export const NotFound = () => (
  <>
    <Heading level={1} data-size='xl'>
      404
    </Heading>
    <Paragraph data-size='lg'>Vi fant ikke siden du lette etter.</Paragraph>
    <Link asChild>
      <RRLink to='/'>Tilbake til forsiden</RRLink>
    </Link>
  </>
);
