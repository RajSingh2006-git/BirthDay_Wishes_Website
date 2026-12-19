import { ArrowRight, ArrowDownRight } from 'lucide-react';
import { SERVICES, SITE_CONFIG } from '../data/siteConfig';
import { SafeImage } from './SafeImage';

interface HeroProps {
  onStartProject: () => void;
}

const CAPABILITY_NOTES: Record<string, string> = {
  Websites: 'Fast, mobile-ready business sites',
  SEO: 'Local & organic search foundations',
  'Social Media': 'Consistent planning and content',
  Branding: 'Visual identity and design systems',
};

export function Hero({ onStartProject }: HeroProps) {
  return (
    <section
      id="top"
      className="relative bg-[#060B16] border-b border-slate-800/60 overflow-hidden"
    >
      {/* Restrained architectural grid & ambient navy-blue depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hero-grid opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 right-[-6%] w-[720px] h-[540px] rounded-full bg-blue-600/12 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[-10%] w-[520px] h-[360px] rounded-full bg-blue-900/15 blur-[100px]"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-12 pb-14 md:pt-16 md:pb-20 lg:pt-24 lg:pb-24">
        {/* Balanced 2-column split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 min-w-0 flex flex-col justify-center hero-enter">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-5 sm:mb-6">
              <span aria-hidden="true" className="hidden sm:inline-block w-8 h-px bg-blue-400/80 shrink-0" />
              <p className="text-xs sm:text-sm font-medium text-blue-300 tracking-wide">
                Digital Marketing Agency · {SITE_CONFIG.location.city},{' '}
                {SITE_CONFIG.location.state}
              </p>
            </div>

            <h1 className="font-display text-[clamp(2.1rem,4.65vw,4.15rem)] font-semibold leading-[1.08] lg:leading-[1.04] tracking-[-0.03em] text-white break-words">
              Clear websites and practical marketing built to{' '}
              <span className="text-blue-200">grow local businesses.</span>
            </h1>

            <p className="mt-6 text-base md:text-[1.08rem] leading-[1.68] text-slate-300 max-w-xl">
              {SITE_CONFIG.brandName} partners with small businesses, startups, and
              entrepreneurs in {SITE_CONFIG.location.city} and across India to build
              dependable websites, sharper search visibility, thoughtful social media,
              and cohesive branding.
            </p>

            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={onStartProject}
                className="group inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3.5 text-sm md:text-base font-medium text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_14px_30px_-14px_rgba(37,99,235,0.75)] transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                Start a Project
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <a
                href="#services"
                className="nav-underline self-center sm:self-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-sm md:text-base font-medium text-slate-200 hover:text-white transition-colors py-2 whitespace-nowrap"
              >
                Explore Services
                <ArrowDownRight className="w-4 h-4 text-blue-400" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 flex hero-enter-delay">
            <div className="group relative w-full aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[480px] rounded-2xl overflow-hidden media-frame bg-[#0A1222]">
              <SafeImage
                src={SITE_CONFIG.media.heroStudio}
                alt={SITE_CONFIG.media.heroStudioAlt}
                fallbackTitle="BrightWave Studio Workspace"
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B16]/88 via-[#060B16]/20 to-transparent"
              />
              <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1.5 sm:gap-2 pt-3 sm:pt-4 border-t border-white/15">
                <p className="text-xs sm:text-sm font-medium text-white leading-snug">
                  Serving small businesses, startups &amp; founders
                </p>
                <span className="text-xs text-slate-200/90 whitespace-nowrap shrink-0">
                  {SITE_CONFIG.location.city}, {SITE_CONFIG.location.country}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column capability strip below hero split */}
        <div className="mt-12 sm:mt-16 lg:mt-20 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => (
            <a
              key={service.id}
              href={`#${service.id}`}
              className="capability-link group flex flex-col gap-1.5 sm:gap-2 py-5 sm:pt-6 sm:pb-4 border-b border-slate-800/60 last:border-b-0 sm:border-b-0 sm:odd:pr-6 sm:even:pl-6 lg:odd:pl-0 lg:even:pl-0 lg:pr-6 transition-colors min-w-0"
            >
              <span className="text-xs font-medium text-blue-300 tabular-nums tracking-wide">
                {service.number}
              </span>
              <span className="font-display text-[1.05rem] font-semibold text-white group-hover:text-blue-200 transition-colors flex items-center justify-between gap-2">
                {service.title}
                <ArrowRight
                  className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-300 group-hover:translate-x-0.5 transition-all shrink-0"
                  aria-hidden="true"
                />
              </span>
              <span className="text-sm text-slate-400 leading-snug">
                {CAPABILITY_NOTES[service.shortLabel]}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
