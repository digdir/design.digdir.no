import { Outlet } from 'react-router';
import classes from './layout.module.css';

/** For pages that belong to no profile: the content in a centred column. */
export default function SiteLayout() {
  return (
    <div className={classes.content}>
      <Outlet />
    </div>
  );
}
