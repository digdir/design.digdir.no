import { redirect } from 'react-router';

const CONTACT_FORM_URL =
  'https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=D1aOAK8I7EygVrNUR1A5kV6NT7-Kiu1NlAcA0rTQlOlUNE9FQ0FESlRDWVY1QU5UOEFWSVZEQlhCSy4u';

export const loader = () => redirect(CONTACT_FORM_URL);
