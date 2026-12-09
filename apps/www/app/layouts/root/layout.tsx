import { Outlet } from 'react-router';
import { Footer } from '~/_components/footer/footer';
import { Header } from '~/_components/header/header';
import classes from './layout.module.css';

export default function RootLayout() {
  return (
    <>
      <Header />
      <main id='main' className={classes.main}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
