import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, SITE_CONFIG } from '../data/siteConfig';

interface NavbarProps {
  onStartProject: () => void;
}

export function Navbar({ onStartProject }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    firstMobileLinkRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleMobileLinkClick = () => {
    setMobileMenuOpen(false);
  };

  const handleMobileStartProject = () => {
    setMobileMenuOpen(false);
    onStartProject();
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 border-b ${
          scrolled
            ? 'bg-[#060B16]/90 backdrop-blur-md border-slate-800/80 shadow-[0_8px_28px_-18px_rgba(0,0,0,0.9)]'
            : 'bg-[#060B16]/75 backdrop-blur-sm border-slate-800/40'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-10 h-16 md:h-20 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-base sm:text-lg lg:text-xl font-semibold tracking-tight text-white hover:text-blue-200 transition-colors whitespace-nowrap shrink-0"
          >
            {SITE_CONFIG.brandName}
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 lg:gap-8 text-[13px] lg:text-sm font-medium text-slate-300"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-underline hover:text-white transition-colors whitespace-nowrap shrink-0 py-1.5"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary action + mobile toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartProject}
              className="hidden md:inline-flex items-center justify-center md:px-4 lg:px-5 py-2.5 text-[13px] lg:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-12px_rgba(37,99,235,0.65)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start a Project
            </button>

            <button
              ref={toggleButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-200 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Responsive mobile drawer rendered outside header so backdrop-blur cannot clip fixed positioning */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="md:hidden fixed inset-x-0 top-16 bottom-0 z-50 h-[calc(100dvh-4rem)] bg-[#060B16] border-t border-slate-800/80 animate-panel-enter overflow-y-auto"
        >
          <nav
            aria-label="Mobile navigation links"
            className="px-5 py-6 flex flex-col divide-y divide-slate-800/70"
          >
            {NAV_ITEMS.map((item, index) => (
              <a
                key={item.href}
                ref={index === 0 ? firstMobileLinkRef : undefined}
                href={item.href}
                onClick={handleMobileLinkClick}
                className="py-4 min-h-[52px] flex items-center text-lg font-display font-medium text-slate-100 hover:text-blue-300 transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-8 pb-6">
              <button
                type="button"
                onClick={handleMobileStartProject}
                className="w-full min-h-[48px] py-3.5 px-6 text-base font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-colors cursor-pointer"
              >
                Start a Project
              </button>
              <p className="mt-5 text-sm text-slate-400">
                {SITE_CONFIG.location.city}, {SITE_CONFIG.location.state},{' '}
                {SITE_CONFIG.location.country}
              </p>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
