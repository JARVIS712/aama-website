// The five AAMA companies and the copy that describes them.
// `kind` drives the small glyph used across the page:
//   product = solid green square, media = solid ink square, service = hatched square.

import { site } from './site';

export type Kind = 'product' | 'media' | 'service';

export const kindLabel: Record<Kind, string> = {
  product: 'Product',
  media: 'Media',
  service: 'Service',
};

export interface Frame {
  kind: Kind;
  title: string;
  note: string;
  x: number; // grid column (0-11)
  y: number; // grid row (0-6)
  w: number;
  h: number;
  right?: boolean; // pin the chip to the frame's right edge
}

export interface Company {
  id: 'paperly' | 'news' | 'politics' | 'aads' | 'talks';
  name: string;
  short: string;
  kind: Kind;
  summary: string;
  audience: string;
  does: string;
  href: string;
  external?: boolean;
  site?: string; // the address shown on the link when the company has its own site
  heroAlt: string;
  frames: Frame[];
}

export const companies: Company[] = [
  {
    id: 'paperly',
    name: 'Paperly',
    short: 'Paperly',
    kind: 'product',
    summary: 'An AI exam engine that helps school students ace their exams.',
    audience: 'School students',
    does: 'Exam practice, marking and revision',
    href: 'https://paperly.academy',
    external: true,
    site: 'paperly.academy',
    heroAlt: 'Students in a classroom listening to a teacher',
    frames: [
      { kind: 'product', title: 'Paperly', note: 'Practise a past paper', x: 7, y: 2, w: 2, h: 2 },
      { kind: 'service', title: 'Marked', note: 'Feedback on every answer', x: 10, y: 0, w: 2, h: 2, right: true },
      { kind: 'media', title: 'Next up', note: 'Revise weak topics', x: 5, y: 4, w: 1, h: 1 },
    ],
  },
  {
    id: 'news',
    name: 'AAMA News',
    short: 'News',
    kind: 'media',
    summary: 'An AI news engine that compiles many sources into accurate, neutral stories.',
    audience: 'Readers',
    does: 'Many sources, one neutral story',
    href: site.newsUrl,
    external: true,
    site: 'aama.news',
    heroAlt: 'A stack of folded newspapers',
    frames: [
      { kind: 'product', title: 'Sources', note: 'Gathered and compared', x: 6, y: 3, w: 2, h: 1 },
      { kind: 'service', title: 'Checked', note: 'Claims cross-referenced', x: 10, y: 1, w: 2, h: 2, right: true },
      { kind: 'media', title: 'Published', note: 'One neutral story', x: 11, y: 5, w: 1, h: 1, right: true },
    ],
  },
  {
    id: 'politics',
    name: 'AAMA Politics',
    short: 'Politics',
    kind: 'service',
    summary:
      'Modern political campaigns built on engineering, cybersecurity and predictive analysis.',
    audience: 'Parties and candidates',
    does: 'Campaign engineering, security and analytics',
    href: 'https://politics.aama.lk',
    external: true,
    site: 'politics.aama.lk',
    heroAlt: 'A parliamentary chamber seen from the gallery',
    frames: [
      { kind: 'product', title: 'Sentiment', note: 'Mapped by district', x: 5, y: 2, w: 2, h: 2 },
      { kind: 'service', title: 'Secured', note: 'Campaign infrastructure', x: 10, y: 0, w: 2, h: 2, right: true },
      { kind: 'media', title: 'Forecast', note: 'Predictive models', x: 8, y: 5, w: 1, h: 1 },
    ],
  },
  {
    id: 'aads',
    name: 'Aadhi Digital Services',
    short: 'AADS',
    kind: 'service',
    summary:
      'IT services, websites and apps, and AI integration for small and medium businesses.',
    audience: 'Small and medium businesses',
    does: 'Zoho, Frappe, web, apps and AI',
    href: 'https://aads.lk',
    external: true,
    site: 'aads.lk',
    heroAlt: 'Cabled server racks in a data room',
    frames: [
      { kind: 'product', title: 'Automated', note: 'Invoice approvals', x: 4, y: 3, w: 3, h: 1 },
      { kind: 'service', title: 'Integrated', note: 'Zoho and Frappe', x: 7, y: 1, w: 2, h: 2 },
      { kind: 'media', title: 'Managed', note: 'IT that stays up', x: 6, y: 5, w: 1, h: 1 },
    ],
  },
  {
    id: 'talks',
    name: 'Janakan Talks',
    short: 'Talks',
    kind: 'media',
    summary:
      'A podcast hosted by Janakan Sivagnanam on politics, society and everyday life.',
    audience: 'Listeners',
    does: 'Long-form conversations',
    href: '/talks/',
    heroAlt: 'A studio microphone in a dark room',
    frames: [
      { kind: 'media', title: 'On air', note: 'Politics and society', x: 7, y: 2, w: 2, h: 2 },
      { kind: 'service', title: 'Guests', note: 'People who build things', x: 10, y: 0, w: 2, h: 2, right: true },
      { kind: 'product', title: 'Listen', note: 'Wherever you get podcasts', x: 9, y: 5, w: 1, h: 1 },
    ],
  },
];

// "Who we serve" strip: one tile per audience.
export const audiences = [
  {
    id: 'paperly',
    title: 'Students',
    text: 'Preparing for O/L or A/L exams? Paperly sets practice questions, marks each answer and shows what to revise.',
    company: 'Paperly',
    kind: 'product' as Kind,
    alt: 'A student writing notes at a desk',
  },
  {
    id: 'news',
    title: 'Readers',
    text: 'One story, reported ten ways. AAMA News reads the sources, keeps what is confirmed and writes it plainly.',
    company: 'AAMA News',
    kind: 'media' as Kind,
    alt: 'A vintage typewriter with a sheet of paper reading News',
  },
  {
    id: 'politics',
    title: 'Campaigns',
    text: 'A campaign needs to know where it stands. AAMA Politics brings data, forecasting and secure systems.',
    company: 'AAMA Politics',
    kind: 'service' as Kind,
    alt: 'A hand placing a ballot into a ballot box',
  },
  {
    id: 'aads',
    title: 'Businesses',
    text: 'A growing company outgrows spreadsheets. AADS sets up Zoho or Frappe, builds the site and automates the busywork.',
    company: 'Aadhi Digital Services',
    kind: 'service' as Kind,
    alt: 'A team working together around laptops',
  },
  {
    id: 'talks',
    title: 'Listeners',
    text: 'Long conversations on politics, social issues and technology, for people who want more than a headline.',
    company: 'Janakan Talks',
    kind: 'media' as Kind,
    alt: 'A microphone on a stand in a dim studio',
  },
];

export const platforms = {
  business: ['Zoho', 'Frappe', 'ERPNext', 'Google Workspace', 'Microsoft 365', 'WhatsApp Business', 'WordPress', 'Shopify'],
  ai: ['OpenAI', 'Claude', 'Gemini', 'Llama', 'Mistral', 'n8n', 'Zapier', 'Make'],
};

export const services = [
  {
    key: 'IT services',
    problem: 'Stock and sales don’t match',
    outcome: 'One view of inventory',
    example: 'Connect sales and stock in ERPNext so each sale updates the quantity on hand.',
    href: 'https://aads.lk/managed-it',
    text: 'Zoho subscriptions, Frappe and ERPNext integrations, and managed IT for day-to-day operations.',
  },
  {
    key: 'Web & apps',
    problem: 'Customers can’t book online',
    outcome: 'A booking page they can use',
    example: 'Let customers choose a time and request an appointment on your website.',
    href: 'https://aads.lk/websites',
    text: 'Websites and applications for small and medium companies, at a price that makes sense.',
  },
  {
    key: 'AI integration',
    problem: 'The same questions pile up',
    outcome: 'Answers to common questions',
    example: 'A chatbot answers routine questions and sends harder ones to your team.',
    href: 'https://aads.lk/ai-integration',
    text: 'AI automations, workflow management, custom AI applications and chatbots.',
  },
];
