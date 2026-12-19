import {
  ArrowUpRight,
  Check,
  Globe,
  Palette,
  Search,
  Share2,
} from 'lucide-react';
import { SERVICES, ServiceCategory } from '../data/siteConfig';
import { SectionHeading } from './SectionHeading';
import { Reveal } from './Reveal';

interface ServicesProps {
  onSelectService: (service: ServiceCategory) => void;
}

const SERVICE_ICONS = {
  'website-development': Globe,
  'seo-services': Search,
  'social-media-marketing': Share2,
  'branding-and-design': Palette,
} as const;

export function Services({ onSelectService }: ServicesProps) {
  return (
    <section
      id="services"
      className="bg-[#060B16] border-b border-slate-800/60 py-16 sm:py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14 md:mb-16">
            <SectionHeading
              eyebrow="Services"
              title="Four core capabilities working together for your brand."
              className="max-w-2xl"
            />
            <p className="text-sm md:text-base text-slate-400 max-w-md leading-relaxed">
              Engage us for a single focused need—such as a new website or brand
              refresh—or combine disciplines into a cohesive launch plan.
            </p>
          </div>
        </Reveal>

        {/* Asymmetric bento grid (7/5 then 5/7 on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-7">
          {SERVICES.map((service, index) => {
            const isWide = index === 0 || index === 3;
            const Icon =
              SERVICE_ICONS[service.id as keyof typeof SERVICE_ICONS] ?? Globe;
            const cleanNum = service.number.replace('.', '');

            return (
              <Reveal
                key={service.id}
                delay={index * 65}
                className={`min-w-0 flex ${
                  isWide ? 'md:col-span-6 lg:col-span-7' : 'md:col-span-6 lg:col-span-5'
                }`}
              >
                <article
                  id={service.id}
                  className="scroll-mt-24 w-full min-w-0 flex flex-col justify-between p-6 sm:p-7 lg:p-9 rounded-2xl surface-card surface-card-interactive"
                >
                  <div className="min-w-0">
                    {/* Top row: subtle domain icon + editorial index */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center shrink-0">
                        <Icon
                          className="w-5 h-5 text-blue-300"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="font-display text-2xl font-medium text-blue-400/45 tabular-nums leading-none">
                        {cleanNum}
                      </span>
                    </div>

                    <h3 className="mt-5 sm:mt-6 font-display text-xl sm:text-2xl lg:text-[1.65rem] font-semibold text-white tracking-[-0.02em] break-words">
                      {service.title}
                    </h3>

                    <p className="mt-3 text-sm md:text-base leading-[1.68] text-slate-300 max-w-xl">
                      {service.summary}
                    </p>

                    <p className="mt-4 text-xs md:text-sm text-slate-400">
                      <span className="text-slate-200 font-medium">Ideal for:</span>{' '}
                      {service.idealFor}
                    </p>

                    <ul
                      className={`mt-6 sm:mt-7 pt-6 border-t border-slate-800/80 grid grid-cols-1 gap-x-6 gap-y-3 ${
                        isWide ? 'lg:grid-cols-2' : ''
                      }`}
                    >
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-slate-300 leading-snug"
                        >
                          <Check
                            className="w-4 h-4 text-blue-400 mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-3 border-t border-slate-800/70">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      className="group inline-flex items-center justify-between gap-3 w-full min-h-[44px] py-2 text-left text-sm font-medium text-blue-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <span>Discuss {service.title}</span>
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
