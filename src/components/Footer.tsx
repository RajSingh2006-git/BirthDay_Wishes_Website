import { ExternalLink, ArrowUp } from 'lucide-react';
import { NAV_ITEMS, SERVICES, SITE_CONFIG, buildWhatsAppUrl } from '../data/siteConfig';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#040812] border-t border-slate-800/75">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-16 md:py-20">
        <h2 className="sr-only">Footer navigation and contact information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand summary */}
          <div className="lg:col-span-4 min-w-0 space-y-4">
            <a
              href="#top"
              className="font-display text-xl font-semibold text-white tracking-tight inline-block hover:text-blue-200 transition-colors"
            >
              {SITE_CONFIG.brandName}
            </a>
            <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
              Digital marketing, websites, SEO, and branding crafted for small businesses,
              startups, and entrepreneurs in {SITE_CONFIG.location.city},{' '}
              {SITE_CONFIG.location.state}.
            </p>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs break-words">
              Fictional agency website built for demonstration. Replace placeholder contact
              details and sample content inside{' '}
              <code className="text-slate-400">src/data/siteConfig.ts</code>.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 min-w-0">
            <h3 className="text-sm font-medium text-white mb-4">Navigation</h3>
            <ul className="space-y-1.5 text-sm text-slate-400">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="py-1 inline-flex items-center hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 min-w-0">
            <h3 className="text-sm font-medium text-white mb-4">Services</h3>
            <ul className="space-y-1.5 text-sm text-slate-400">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <a
                    href={`#${service.id}`}
                    className="py-1 inline-flex items-center hover:text-white transition-colors"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-3 min-w-0">
            <h3 className="text-sm font-medium text-white mb-4">Connect</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                {SITE_CONFIG.location.city}, {SITE_CONFIG.location.state},{' '}
                {SITE_CONFIG.location.country}
              </li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="py-0.5 inline-block hover:text-white transition-colors break-all"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="py-0.5 inline-block hover:text-white transition-colors tabular-nums"
                >
                  {SITE_CONFIG.contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1 inline-flex items-center gap-1.5 text-blue-300 hover:text-white transition-colors"
                >
                  WhatsApp (Placeholder)
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-400">
              {SITE_CONFIG.socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="py-1 hover:text-white transition-colors nav-underline"
                >
                  {social.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 sm:mt-14 pt-8 border-t border-slate-800/75 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-500">
          <p>
            © {currentYear} {SITE_CONFIG.brandName}. Fictional business website for
            demonstration purposes.
          </p>
          <a
            href="#top"
            className="min-h-[40px] inline-flex items-center gap-1.5 hover:text-slate-200 transition-colors self-start sm:self-auto"
          >
            Back to top
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
