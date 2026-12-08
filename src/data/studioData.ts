import type { AgentId, ProjectItem, StudioSettings } from '../types';

export const STUDIO_DEFAULTS: StudioSettings = {
  businessName: 'GlobalWeb Studio',
  email: 'edwinmunene558@gmail.com',
  whatsapp: '+254 108 561 563',
  location: 'Serving clients worldwide.',
  hours: 'Monday–Saturday, by appointment.',
};

export const ARETHA_PORTRAIT = '/src/assets/images/agent_cyber_aretha_1796711710787.jpg';

export const SERVICES_LIST = [
  {
    number: '01',
    title: 'Professional Website Design',
    description:
      'We create attractive, responsive websites that showcase your business and make it easier for customers to find and contact you.',
    includes: [
      'Professional homepage',
      'About your business',
      'Products and services',
      'Contact information',
      'Mobile-friendly layout',
      'Enquiry and contact options',
    ],
  },
  {
    number: '02',
    title: 'Ecommerce Website Solutions',
    description:
      'Take your business online and make it easier for customers to discover and order your products.',
    includes: [
      'Online product catalogue',
      'Product descriptions and images',
      'Shopping and ordering features',
      'Payment integration where supported',
      'Customer contact options',
    ],
  },
  {
    number: '03',
    title: 'Restaurant and Hotel Websites',
    description:
      'Give your hospitality business a professional online identity built for reservations and guest enquiries.',
    includes: [
      'Restaurant or hotel introduction',
      'Food and drink menus',
      'Accommodation information',
      'Booking and enquiry options',
      'Location and contact information',
      'Photo galleries',
    ],
  },
  {
    number: '04',
    title: 'Landing Page Design',
    description:
      'A focused website page designed to introduce your business, promote an offer and encourage customers to take action.',
    includes: [
      'Clear value proposition',
      'Focused conversion flow',
      'Fast mobile loading',
      'Direct enquiry capture',
    ],
  },
  {
    number: '05',
    title: 'Website Maintenance',
    description:
      'Keep your website updated and working smoothly with reliable ongoing technical support.',
    includes: [
      'Content updates',
      'Image replacement',
      'Basic website checks',
      'Text and information changes',
      'General website assistance',
    ],
  },
  {
    number: '06',
    title: 'Social Media Design',
    description:
      'Improve your online presentation with professional digital graphics and consistent branded content.',
    includes: [
      'Promotional graphics',
      'Social media posts',
      'Business banners',
      'Brand consistency',
    ],
  },
];

export const PRICING_PACKAGES = [
  {
    id: 'basic',
    name: 'Basic Website',
    audience: 'Ideal for individuals and small businesses getting started online.',
    price: '$80',
    cadence: 'One-time build',
    featured: false,
    includes: [
      'Basic professional website',
      'Up to 3 pages',
      'Mobile-friendly design',
      'Contact information',
      'Basic SEO setup',
    ],
  },
  {
    id: 'business',
    name: 'Business Website',
    audience: 'Ideal for growing businesses expanding customer reach.',
    price: '$120',
    cadence: 'One-time build',
    featured: true,
    includes: [
      'Up to 5 pages',
      'Professional visual design',
      'Services and product sections',
      'Contact and enquiry options',
      'Mobile-friendly layout',
      'Basic SEO setup',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Website',
    audience: 'Ideal for established businesses requiring custom features.',
    price: '$250',
    cadence: 'One-time build',
    featured: false,
    includes: [
      'Up to 8 pages',
      'Premium visual design',
      'Advanced content sections',
      'Gallery and enquiry features',
      'Additional customization',
      'Basic SEO setup',
    ],
  },
  {
    id: 'care',
    name: 'Website Care',
    audience: 'For customers who need ongoing website support and updates.',
    price: 'From $25',
    cadence: 'Per month',
    featured: false,
    includes: [
      'Agreed content updates',
      'Basic maintenance',
      'Technical checks',
      'Customer support',
    ],
  },
];

export const DEMO_PROJECTS: ProjectItem[] = [
  {
    id: 'restaurant-website-demo',
    slug: 'restaurant-website-demo',
    title: 'Restaurant Website Demo',
    category: 'Restaurant',
    priceLabel: '$120',
    summary:
      'Professional restaurant presentation featuring a seasonal menu, curated food gallery, location details, and direct reservation enquiries.',
    maskedUrl: 'gws-aurora-dining.studio/••••',
    imagePath: '/src/assets/images/demo_restaurant_web_1796711710985.jpg',
    features: [
      'Interactive food and drink menu layout',
      'Dish & dining atmosphere photo gallery',
      'Table reservation enquiry form',
      'Mobile-first opening hours & map links',
    ],
    isDemo: true,
    published: true,
    ownerId: 'studio-demo',
  },
  {
    id: 'hotel-website-demo',
    slug: 'hotel-website-demo',
    title: 'Hotel Website Demo',
    category: 'Hotel',
    priceLabel: '$250',
    summary:
      'Modern hospitality showcase presenting suites, guest facilities, editorial photography, and streamlined booking enquiries.',
    maskedUrl: 'gws-costa-luna.studio/••••',
    imagePath: '/src/assets/images/demo_hotel_web_1796711710470.jpg',
    features: [
      'Room & suite showcase with rate cards',
      'Facilities & resort photography gallery',
      'Direct room availability & booking enquiry',
      'International guest WhatsApp concierge link',
    ],
    isDemo: true,
    published: true,
    ownerId: 'studio-demo',
  },
  {
    id: 'online-shop-demo',
    slug: 'online-shop-demo',
    title: 'Online Shop Demo',
    category: 'E-commerce',
    priceLabel: '$250',
    summary:
      'Clean digital storefront displaying curated products, transparent pricing, variant details, and customer ordering workflows.',
    maskedUrl: 'gws-aura-retail.studio/••••',
    imagePath: '/src/assets/images/demo_ecommerce_web_1796711710799.jpg',
    features: [
      'Searchable product catalogue & category tabs',
      'Product detail cards with crisp imagery',
      'Cart & direct WhatsApp / payment ordering',
      'Mobile-ready checkout experience',
    ],
    isDemo: true,
    published: true,
    ownerId: 'studio-demo',
  },
  {
    id: 'business-website-demo',
    slug: 'business-website-demo',
    title: 'Business & Cyberpunk Studio Demo',
    category: 'Cyberpunk & AI',
    priceLabel: '$120',
    summary:
      'High-contrast corporate and cyberpunk-inspired digital consultancy site engineered for entrepreneurs, tech teams, and service providers.',
    maskedUrl: 'gws-cyber-frontier.studio/••••',
    imagePath: '/src/assets/images/demo_business_web_1796711711497.jpg',
    features: [
      'Structured service & capability presentation',
      'High-contrast dark architectural showcase',
      'Anti-spam validated lead capture form',
      'Basic SEO & fast static delivery',
    ],
    isDemo: true,
    published: true,
    ownerId: 'studio-demo',
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Professional Presentation',
    detail: 'Make a strong first impression with a website that represents your business clearly.',
  },
  {
    title: 'Mobile-Friendly Design',
    detail: 'Give visitors a smooth browsing experience across mobile phones, tablets and computers.',
  },
  {
    title: 'Customer-Focused Approach',
    detail: 'We listen to your requirements and build around your actual business goals.',
  },
  {
    title: 'Affordable Solutions',
    detail: 'Choose a transparent package that matches your current business stage and budget.',
  },
  {
    title: 'Ongoing Support',
    detail: 'We can continue assisting you after your website is delivered through agreed support packages.',
  },
  {
    title: 'Worldwide Service',
    detail: 'We welcome enquiries from businesses and entrepreneurs around the world.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Tell Us About Your Business',
    detail: 'Share your business name, services, goals and website requirements.',
  },
  {
    step: '02',
    title: 'Choose Your Package',
    detail: 'We discuss the best solution and provide a clear project quotation.',
  },
  {
    step: '03',
    title: 'Design and Development',
    detail: 'We create your website based on the agreed requirements.',
  },
  {
    step: '04',
    title: 'Review and Feedback',
    detail: 'You review the website and request the agreed revisions.',
  },
  {
    step: '05',
    title: 'Launch Your Website',
    detail: 'After approval and final payment, we arrange publication and handover according to the agreement.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How much does a website cost?',
    a: 'Our introductory packages start from $80. Final prices depend on the features, number of pages and project requirements.',
  },
  {
    q: 'How long does it take to build a website?',
    a: 'A simple website may take several days. More complex projects may require additional time depending on content and revisions.',
  },
  {
    q: 'Can you build websites for international clients?',
    a: 'Yes. We welcome enquiries from clients worldwide and collaborate remotely across time zones.',
  },
  {
    q: 'Will my website work on mobile phones?',
    a: 'Yes. We build responsive websites designed to work cleanly across mobile phones, tablets and desktop devices.',
  },
  {
    q: 'Can I request changes after delivery?',
    a: 'Yes. Changes can be arranged according to your project agreement or an ongoing Website Care maintenance package.',
  },
  {
    q: 'Do you build online shops?',
    a: 'Yes. We provide ecommerce design, product catalogue presentation and ordering solutions.',
  },
  {
    q: 'Do you provide website maintenance?',
    a: 'Yes. Ongoing support, content updates and technical checks are available from $25/month.',
  },
  {
    q: 'How do I get started?',
    a: 'Contact us with your business details and the type of website you need. We will discuss your requirements and provide a quotation.',
  },
];

export interface AgentMeta {
  id: AgentId;
  name: string;
  role: string;
  specialty: string;
  samplePrompts: string[];
}

export const AI_AGENTS: AgentMeta[] = [
  {
    id: 'aretha',
    name: 'Cyber Aretha',
    role: 'Chief Cyber Security Officer',
    specialty: 'Live HTTP header audits, CSP/HSTS posture, Firestore security rules, and Cloud Run defense.',
    samplePrompts: [
      'Audit our CSP, HSTS, and contact form rate limiting for common web attack vectors.',
      'Review our Firestore RBAC rules for PII leakage or unverified email risks.',
      'List priority hardening actions before launching a client ecommerce storefront on Cloud Run.',
    ],
  },
  {
    id: 'vex',
    name: 'Vex',
    role: 'Website Diagnostics & Repair Engineer',
    specialty: 'Diagnoses layout bugs, SEO metadata gaps, latency spikes, and form/API failures with exact fixes.',
    samplePrompts: [
      'Diagnose why a client landing page feels slow on mobile and give a prioritized checklist.',
      'Check what essential SEO tags and OpenGraph attributes every GlobalWeb Studio site should ship.',
      'Troubleshoot intermittent 503 upstream model spikes and verify our failover behavior.',
    ],
  },
  {
    id: 'nova',
    name: 'Nova',
    role: 'Client Enquiries & Quotations Specialist',
    specialty: 'Turns client business ideas into clear scope proposals, package matches, and turnaround estimates.',
    samplePrompts: [
      'Draft a friendly quotation for a 5-page restaurant website with menu gallery and WhatsApp booking.',
      'Compare Basic ($80) vs Business ($120) vs Premium ($250) for a growing clothing boutique.',
      'Write a follow-up email responding to a hotel owner asking about Website Care ($25/mo).',
    ],
  },
  {
    id: 'kairo',
    name: 'Kairo',
    role: 'Web & Cyberpunk Architecture Lead',
    specialty: 'Designs navigation architecture, cyberpunk-inspired visual systems, and scalable web infrastructure.',
    samplePrompts: [
      'Design a 5-section information architecture for a boutique hotel website with high enquiry conversion.',
      'Outline a cyberpunk-inspired tech consultancy homepage without sacrificing readability or contrast.',
      'Recommend how GlobalWeb Studio AI agents monitor site health and live audit logs.',
    ],
  },
];
