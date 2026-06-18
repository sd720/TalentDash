import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'TalentDash — India Career Intelligence Platform',
    template: '%s | TalentDash',
  },
  description: 'TalentDash is India\'s structured compensation intelligence platform. Level-by-level salary data, company reviews, interview insights — all in one place.',
  keywords: ['salary', 'compensation', 'tech jobs', 'India', 'LPA', 'levels', 'career intelligence'],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://talentdash.in'),
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'TalentDash',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#F7F7F7] font-sans antialiased">
        {/* Navigation */}
        <nav className="bg-white border-b border-[#EBEBEB] sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo */}
              <a href="/" className="flex items-center gap-2 group">
                <div className="w-8 h-8 bg-[#FF5A5F] rounded-lg flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                  <svg className="w-4.5 h-4.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                  </svg>
                </div>
                <span className="text-xl font-bold text-[#222222] tracking-tight">
                  Talent<span className="text-[#FF5A5F]">Dash</span>
                </span>
              </a>

              {/* Nav Links */}
              <div className="hidden md:flex items-center gap-1">
                {[
                  { href: '/salaries', label: 'Salaries' },
                  { href: '/companies', label: 'Companies' },
                  { href: '/compare', label: 'Compare' },
                ].map(link => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="px-3 py-2 text-sm font-medium text-[#484848] rounded-lg hover:bg-[#F7F7F7] hover:text-[#222222] transition-all"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              {/* CTA */}
              <div className="flex items-center gap-3">
                <a
                  href="/salaries"
                  className="hidden sm:inline-flex items-center gap-1.5 bg-[#FF5A5F] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#e04f54] transition-all shadow-sm hover:shadow-md"
                >
                  Browse Salaries
                </a>
              </div>
            </div>
          </div>
        </nav>

        {/* Main content */}
        <main>{children}</main>

        {/* Footer */}
        <footer className="bg-white border-t border-[#EBEBEB] mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="col-span-1 md:col-span-2">
                <a href="/" className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 bg-[#FF5A5F] rounded-md flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                    </svg>
                  </div>
                  <span className="font-bold text-[#222222]">TalentDash</span>
                </a>
                <p className="text-sm text-[#717171] max-w-xs leading-relaxed">
                  India&apos;s structured compensation intelligence platform. Structured, comparable, decision-ready career data.
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#222222] uppercase tracking-wider mb-3">Product</h4>
                <ul className="space-y-2">
                  {[['Salaries', '/salaries'], ['Companies', '/companies'], ['Compare', '/compare']].map(([label, href]) => (
                    <li key={href}>
                      <a href={href} className="text-sm text-[#717171] hover:text-[#FF5A5F] transition-colors">{label}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#222222] uppercase tracking-wider mb-3">Top Companies</h4>
                <ul className="space-y-2">
                  {[['Google', 'google'], ['Amazon', 'amazon'], ['Meta', 'meta'], ['Microsoft', 'microsoft'], ['Flipkart', 'flipkart']].map(([name, slug]) => (
                    <li key={slug}>
                      <a href={`/companies/${slug}`} className="text-sm text-[#717171] hover:text-[#FF5A5F] transition-colors">{name}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="border-t border-[#EBEBEB] mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-[#717171]">© 2025 TalentDash. All salary data is anonymized and aggregated.</p>
              <p className="text-xs text-[#717171]">Data for informational purposes only. Not financial advice.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
