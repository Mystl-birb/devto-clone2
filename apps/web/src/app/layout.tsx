import './globals.css';
import { Providers } from './Providers';

// Root layout: only the html/body shell that EVERY page shares
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}