export type ServiceCategory =
  | 'Website Development'
  | 'SEO Services'
  | 'Social Media Marketing'
  | 'Branding and Design';

export interface NavItem {
  label: string;
  href: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: ServiceCategory;
  shortLabel: string;
  summary: string;
  idealFor: string;
  deliverables: string[];
  featured?: boolean;
}

export interface PrincipleItem {
  number: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface DemoProject {
  id: string;
  title: string;
  conceptCategory: ServiceCategory;
  filterGroup: 'Websites' | 'SEO' | 'Social Media' | 'Branding';
  sector: string;
  projectLabel: string;
  image: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  approach: string;
  deliverables: string[];
}

export interface SampleTestimonial {
  id: string;
  quote: string;
  attributionLabel: string;
  contextLabel: string;
}

/**
 * Centralized configuration for BrightWave Studio.
 * Replace placeholder contact details, WhatsApp number, social links,
 * demonstration projects, and sample testimonials when customizing for a live client.
 */
export const SITE_CONFIG = {
  brandName: 'BrightWave Studio',
  tagline: 'Digital Marketing Agency',
  location: {
    city: 'Indore',
    state: 'Madhya Pradesh',
    country: 'India',
    area: 'Vijay Nagar, Indore, Madhya Pradesh 452010',
  },
  contact: {
    email: 'hello@brightwavestudio.example',
    phoneDisplay: '+91 00000 00000',
    phoneHref: 'tel:+910000000000',
    whatsappNumber: '910000000000',
    whatsappDisplay: '+91 00000 00000 (Placeholder)',
    whatsappMessage:
      'Hello BrightWave Studio, I would like to discuss a digital marketing or website project for my business.',
    hours: 'Monday – Saturday, 10:00 AM – 6:30 PM IST',
    placeholderNote:
      'Contact details and the WhatsApp number shown here are placeholders for demonstration. Update them in src/data/siteConfig.ts before launch.',
  },
  media: {
    heroStudio: '/src/assets/images/hero_agency_studio_1797716645834.jpg',
    heroStudioAlt:
      'BrightWave Studio evening workspace with warm desk lighting, timber table, laptops, and tall glass windows.',
    aboutTeam: '/src/assets/images/about_team_collab_1797716647026.jpg',
    aboutTeamAlt:
      'Creative strategists collaborating over design layouts, color swatches, and laptops at a wooden studio table.',
  },
  socialLinks: [
    {
      name: 'Instagram',
      href: 'https://instagram.com/brightwavestudio.example',
      label: 'BrightWave Studio on Instagram (placeholder link)',
    },
    {
      name: 'LinkedIn',
      href: 'https://linkedin.com/company/brightwavestudio-example',
      label: 'BrightWave Studio on LinkedIn (placeholder link)',
    },
    {
      name: 'X (Twitter)',
      href: 'https://x.com/brightwavestudio_example',
      label: 'BrightWave Studio on X (placeholder link)',
    },
  ],
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Why Us', href: '#why-us' },
  { label: 'Our Work', href: '#work' },
  { label: 'Contact', href: '#contact' },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'website-development',
    number: '01.',
    title: 'Website Development',
    shortLabel: 'Websites',
    summary:
      'Fast, mobile-first business websites designed to present your offer clearly and turn visitors into inquiries across phones and desktops.',
    idealFor: 'New ventures, service businesses, clinics, and growing local brands',
    deliverables: [
      'Responsive custom design built for mobile and desktop screens',
      'Clear page structure with inquiry forms and WhatsApp click-to-chat',
      'Accessible typography, clean navigation, and fast page loading',
      'Easy-to-update content structure ready for future expansion',
    ],
    featured: true,
  },
  {
    id: 'seo-services',
    number: '02.',
    title: 'SEO Services',
    shortLabel: 'SEO',
    summary:
      'Structured search visibility work that helps customers in Indore and across India discover your products and services when they search online.',
    idealFor: 'Local businesses seeking steady organic inquiries over time',
    deliverables: [
      'On-page structure, metadata, and clean semantic headings',
      'Local search setup guidance for Google Business Profile',
      'Keyword research focused on real customer intent',
      'Content outlines and technical health checklists',
    ],
  },
  {
    id: 'social-media-marketing',
    number: '03.',
    title: 'Social Media Marketing',
    shortLabel: 'Social Media',
    summary:
      'Consistent, thoughtful social media content and planning that keeps your business active, recognizable, and approachable to your audience.',
    idealFor: 'Consumer brands, cafés, studios, and founder-led startups',
    deliverables: [
      'Monthly content calendar aligned to your offers and seasons',
      'Clean graphic templates and short-form post direction',
      'Clear captions and call-to-action frameworks',
      'Simple audience engagement and review routines',
    ],
  },
  {
    id: 'branding-and-design',
    number: '04.',
    title: 'Branding and Design',
    shortLabel: 'Branding',
    summary:
      'Cohesive visual identities—from logo marks and color palettes to typography and marketing collateral—so every customer touchpoint feels intentional.',
    idealFor: 'Early-stage startups and established businesses refreshing their look',
    deliverables: [
      'Primary logo, simplified mark, and usage guidance',
      'Curated color system and typography pairing',
      'Social profile kits, presentation slides, and print-ready assets',
      'Concise brand guide your team can follow day to day',
    ],
    featured: true,
  },
];

export const PRINCIPLES: PrincipleItem[] = [
  {
    number: '01.',
    title: 'Clear communication, zero jargon',
    description:
      'We explain what we are building, why it matters for your customers, and what happens next in straightforward language—never hiding behind confusing buzzwords.',
  },
  {
    number: '02.',
    title: 'Right-sized for small businesses',
    description:
      'Startups and local businesses need practical priorities, not bloated agency retainers. We structure scope around the pages, channels, and assets that matter first.',
  },
  {
    number: '03.',
    title: 'Design grounded in usability',
    description:
      'Good visuals earn attention, but clear navigation, readable contrast, and honest messaging earn trust. Every screen is built to work smoothly on real phones.',
  },
  {
    number: '04.',
    title: 'Rooted in Indore, built for broader reach',
    description:
      'We understand how local word-of-mouth meets modern online discovery in Madhya Pradesh—combining approachable regional service with contemporary web standards.',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Listen & Scope',
    description:
      'A focused conversation about your business, audience, goals, and realistic timeline before proposing a clear plan.',
  },
  {
    number: '02',
    title: 'Structure & Design',
    description:
      'We map page flow, messaging hierarchy, and visual direction so you can review how everything reads and looks early.',
  },
  {
    number: '03',
    title: 'Build & Review',
    description:
      'Responsive development, search fundamentals, and assets are assembled cleanly, then checked across screen sizes together.',
  },
  {
    number: '04',
    title: 'Launch & Handoff',
    description:
      'We publish cleanly, verify forms and contact links, and share a straightforward guide so your team stays comfortable updating content.',
  },
];

export const DEMO_PROJECTS: DemoProject[] = [
  {
    id: 'malwa-roasters-concept',
    title: 'Malwa Roast Co.',
    conceptCategory: 'Branding and Design',
    filterGroup: 'Branding',
    sector: 'Specialty Coffee Concept',
    projectLabel: 'Demonstration Project',
    image: '/src/assets/images/work_coffee_roaster_1797716647720.jpg',
    imageAlt:
      'Minimalist matte charcoal and cream coffee packaging bags beside a ceramic pour-over cup on dark stone.',
    summary:
      'A fictional packaging and visual identity concept exploring how an independent roastery can stand out cleanly both on café shelves and online.',
    challenge:
      'Small-batch food and beverage founders often start with inconsistent labels and social graphics that make their product feel less cohesive than the craft behind it.',
    approach:
      'We designed a restrained two-tone slate and cream packaging direction, paired with a straightforward visual system that translates seamlessly from bag labels to product photography and social posts.',
    deliverables: [
      'Packaging color system and minimal label layout concept',
      'Product photography direction for web and social channels',
      'Starter brand identity sheet with typography rules',
    ],
  },
  {
    id: 'narmada-loom-concept',
    title: 'Narmada Loom Studio',
    conceptCategory: 'Social Media Marketing',
    filterGroup: 'Social Media',
    sector: 'Apparel Retail Concept',
    projectLabel: 'Demonstration Project',
    image: '/src/assets/images/work_apparel_brand_1797716647670.jpg',
    imageAlt:
      'Folded navy, charcoal, and off-white handloom cotton garments arranged on a stone display bench.',
    summary:
      'A fictional content direction and social storefront plan designed for a regional cotton and linen apparel label targeting online shoppers.',
    challenge:
      'Boutique apparel shops often post sporadic product photos without a clear story, making it harder for new visitors to understand fabric quality, fit, or how to place an order.',
    approach:
      'We structured a repeatable editorial posting rhythm built around fabric close-ups, simple styling guides, seasonal drop announcements, and clear WhatsApp inquiry prompts.',
    deliverables: [
      'Sample 30-day social content calendar and post pillars',
      'Lookbook art direction emphasizing texture and calm lighting',
      'Inquiry-friendly caption and story layout templates',
    ],
  },
  {
    id: 'kaveri-dental-concept',
    title: 'Kaveri Dental Care',
    conceptCategory: 'SEO Services',
    filterGroup: 'SEO',
    sector: 'Local Clinic Concept',
    projectLabel: 'Demonstration Project',
    image: '/src/assets/images/work_dental_clinic_1797716647772.jpg',
    imageAlt:
      'Calm contemporary dental clinic reception area with fluted oak wall paneling, stone desk, and navy accent chair.',
    summary:
      'A fictional local search and website structure concept for a neighborhood dental practice looking to make appointment booking calm and effortless.',
    challenge:
      'Patients searching locally often encounter cluttered clinic sites with buried phone numbers, unclear treatment pages, and missing location details.',
    approach:
      'We mapped clean service-specific page outlines, prominent location and timing blocks, and local SEO structure focused on helping nearby families understand services quickly before calling.',
    deliverables: [
      'Local search page hierarchy and metadata blueprint',
      'Mobile-first appointment and clinic timing section layout',
      'Google Business Profile optimization checklist',
    ],
  },
  {
    id: 'sarvaya-interiors-concept',
    title: 'Sarvaya Living Spaces',
    conceptCategory: 'Website Development',
    filterGroup: 'Websites',
    sector: 'Interior Design Concept',
    projectLabel: 'Demonstration Project',
    image: '/src/assets/images/work_home_interiors_1797716647582.jpg',
    imageAlt:
      'Modern living room interior with a deep navy armchair, walnut shelving, ceramic pieces, and natural afternoon light.',
    summary:
      'A fictional portfolio website layout crafted for a boutique residential interior studio showcasing completed spaces and guiding prospective homeowners to inquire.',
    challenge:
      'Design studios rely heavily on photography, yet oversized images and cluttered sliders frequently slow mobile browsing and distract from the consultation form.',
    approach:
      'We drafted an editorial, image-led page flow with crisp spacing, project filter tabs, concise scope summaries, and a simple consultation request path.',
    deliverables: [
      'Responsive portfolio grid and project detail modal architecture',
      'Editorial typography pairing optimized for dark and neutral photography',
      'Validated consultation inquiry form and contact workflow',
    ],
  },
];

export const SAMPLE_TESTIMONIALS: SampleTestimonial[] = [
  {
    id: 'sample-1',
    quote:
      'Working together felt straightforward from the very first call. Instead of overwhelming us with technical terms, the team outlined clear priorities and delivered a clean website our customers can actually use on their phones.',
    attributionLabel: 'Sample Client Quote 01',
    contextLabel: 'Placeholder — Replace with verified retail business feedback',
  },
  {
    id: 'sample-2',
    quote:
      'Our visual identity and social posts finally look consistent across every platform. Having a practical content plan made it much easier for our small team to stay active each week.',
    attributionLabel: 'Sample Client Quote 02',
    contextLabel: 'Placeholder — Replace with verified startup founder feedback',
  },
  {
    id: 'sample-3',
    quote:
      'Everything from page structure to local search basics was explained clearly before launch. We always knew what was in progress and how to reach the team when we had a question.',
    attributionLabel: 'Sample Client Quote 03',
    contextLabel: 'Placeholder — Replace with verified local service feedback',
  },
];

export function buildWhatsAppUrl(customMessage?: string): string {
  const message = encodeURIComponent(customMessage ?? SITE_CONFIG.contact.whatsappMessage);
  return `https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${message}`;
}
