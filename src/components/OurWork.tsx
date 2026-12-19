import { useRef, useState, type KeyboardEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DEMO_PROJECTS, DemoProject } from '../data/siteConfig';
import { SafeImage } from './SafeImage';
import { SectionHeading } from './SectionHeading';
import { Reveal } from './Reveal';

type FilterOption = 'All' | 'Websites' | 'SEO' | 'Social Media' | 'Branding';

const FILTER_OPTIONS: FilterOption[] = [
  'All',
  'Websites',
  'SEO',
  'Social Media',
  'Branding',
];

interface OurWorkProps {
  onOpenProject: (project: DemoProject) => void;
}

export function OurWork({ onOpenProject }: OurWorkProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % FILTER_OPTIONS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + FILTER_OPTIONS.length) % FILTER_OPTIONS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = FILTER_OPTIONS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextFilter = FILTER_OPTIONS[nextIndex];
    setActiveFilter(nextFilter);
    tabRefs.current[nextIndex]?.focus();
  };

  const filteredProjects =
    activeFilter === 'All'
      ? DEMO_PROJECTS
      : DEMO_PROJECTS.filter((project) => project.filterGroup === activeFilter);

  return (
    <section
      id="work"
      className="bg-[#060B16] border-b border-slate-800/60 py-16 sm:py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12 md:mb-14">
            <div className="max-w-2xl">
              <SectionHeading
                eyebrow="Our Work · Demonstration Projects"
                title="Concept showcases illustrating our design and strategy approach."
              />
              <p className="mt-4 text-sm md:text-base text-slate-400 leading-relaxed max-w-xl">
                Note: All projects below are fictional demonstration concepts created to
                illustrate style, structure, and scope—not completed real client
                engagements or verified business results.
              </p>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-2.5 w-full lg:w-auto lg:shrink-0">
              <div
                role="tablist"
                aria-label="Filter demonstration projects by service"
                className="flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[#0C1527] border border-slate-800/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] max-w-full"
              >
                {FILTER_OPTIONS.map((option, index) => {
                  const isActive = activeFilter === option;
                  return (
                    <button
                      key={option}
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`work-tab-${option.toLowerCase().replace(/\s+/g, '-')}`}
                      aria-selected={isActive}
                      aria-controls="work-gallery-panel"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveFilter(option)}
                      onKeyDown={(e) => handleTabKeyDown(e, index)}
                      className={`min-h-[40px] sm:min-h-[38px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400 tabular-nums" aria-live="polite">
                Showing {filteredProjects.length}{' '}
                {filteredProjects.length === 1
                  ? 'demonstration concept'
                  : 'demonstration concepts'}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Project gallery grid */}
        <div
          id="work-gallery-panel"
          role="tabpanel"
          aria-labelledby={`work-tab-${activeFilter.toLowerCase().replace(/\s+/g, '-')}`}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"
        >
          {filteredProjects.map((project, index) => (
            <Reveal
              key={project.id}
              delay={index * 60}
              className="min-w-0 flex"
            >
              <article className="group w-full min-w-0 flex flex-col rounded-2xl overflow-hidden surface-card surface-card-interactive">
                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  className="text-left flex flex-col h-full w-full min-w-0 cursor-pointer focus-visible:outline-offset-[-2px]"
                  aria-label={`View demonstration project details for ${project.title}`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A1222]">
                    <SafeImage
                      src={project.image}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    {/* Seamless bottom transition into card surface */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#101C34] via-[#101C34]/40 to-transparent"
                    />
                  </div>

                  <div className="p-6 sm:p-7 lg:p-8 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="text-blue-300 font-medium">
                          {project.projectLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.conceptCategory}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.sector}</span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-semibold text-white tracking-[-0.02em] group-hover:text-blue-200 transition-colors">
                        {project.title}
                      </h3>

                      <p className="mt-3 text-sm md:text-[0.97rem] leading-[1.66] text-slate-300">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-7 pt-5 border-t border-slate-800/80 flex items-center justify-between text-sm font-medium text-blue-300 group-hover:text-white transition-colors">
                      <span>View concept breakdown</span>
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
