import { Header } from '../Header';
import { Footer } from '../Footer';

// Layout for normal pages: header on top, content, then dev.to's footer.
// .site-shell is a flex column, like dev.to's <body>: the content grows, so on short pages
// the footer still sits low instead of right under the content.
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
