import { SITE_CONFIG } from '../data/siteConfig';
import { SafeImage } from './SafeImage';
import { SectionHeading } from './SectionHeading';
import { Reveal } from './Reveal';

export function About() {
  return (
    <section
      id="about"
      className="bg-[#0A1222] border-b border-slate-800/60 py-16 sm:py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-5 min-w-0 flex">
            <div className="group relative w-full aspect-[4/3] lg:aspect-auto lg:min-h-[450px] rounded-2xl overflow-hidden media-frame bg-[#0E182D]">
              <SafeImage
                src={SITE_CONFIG.media.aboutTeam}
                alt={SITE_CONFIG.media.aboutTeamAlt}
                fallbackTitle="BrightWave Studio Team"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B16]/82 via-transparent to-transparent"
              />
              <p className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 text-xs font-medium text-slate-200 leading-snug">
                Strategy, design, and development under one roof ·{' '}
                {SITE_CONFIG.location.city}
              </p>
            </div>
          </Reveal>

          <Reveal delay={90} className="lg:col-span-7 min-w-0 flex flex-col justify-center">
            <SectionHeading
              eyebrow="About the Agency"
              title="A focused digital partner built for growing businesses in Indore."
            />

            <div className="mt-6 space-y-4 text-base md:text-[1.05rem] leading-[1.7] text-slate-300 max-w-2xl">
              <p>
                {SITE_CONFIG.brandName} is an independent digital marketing studio based in{' '}
                {SITE_CONFIG.location.city}, {SITE_CONFIG.location.state}. We help small
                business owners, new startups, and solo founders build a credible presence
                online without unnecessary complexity.
              </p>
              <p>
                Too many growing businesses end up with disconnected pieces—a slow
                website, inconsistent social graphics, and marketing plans packed with
                confusing reports. We bring website development, search visibility, social
                media, and branding under one roof so every part of your online presence
                speaks the same clear language.
              </p>
            </div>

            <dl className="mt-10 pt-8 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div>
                <dt className="text-xs font-medium text-slate-400">Location</dt>
                <dd className="mt-2 font-display text-base font-medium text-white">
                  {SITE_CONFIG.location.city}, {SITE_CONFIG.location.state}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Focus</dt>
                <dd className="mt-2 font-display text-base font-medium text-white">
                  Small businesses &amp; startups
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-400">Working Style</dt>
                <dd className="mt-2 font-display text-base font-medium text-white">
                  Practical, transparent scope
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
