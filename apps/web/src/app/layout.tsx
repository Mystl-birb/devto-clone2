import './globals.css';

// Root layout: only the html/body shell that EVERY page shares
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}