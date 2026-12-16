import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = { title: 'Products | Catalogue', description: 'Browse the product catalogue.' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>): React.ReactElement {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header"><div className="shell header-inner"><Link className="brand" href="/products">THE PRODUCT INDEX<span>.</span></Link><span className="header-label">A curated catalogue</span></div></header>
        <main id="main" className="shell">{children}</main>
        <footer className="shell footer">THE PRODUCT INDEX <span>Products, simply presented.</span></footer>
      </body>
    </html>
  );
}
