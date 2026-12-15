import { Header } from '../Header';

// Layout for normal pages: header on top, content below it
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
    </>
  );
}