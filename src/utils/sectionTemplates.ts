import { SectionType, SiteSection } from '../types/site';
import { uid } from './helpers';

export const SECTION_TEMPLATES: {
  type: SectionType;
  label: string;
  description: string;
}[] = [
  {
    type: 'custom_cards',
    label: 'Custom Card Grid',
    description: 'Flexible 2, 3, or 4-column cards with badges, text, and CTA links.',
  },
  {
    type: 'custom_banner',
    label: 'Custom Banner / CTA',
    description: 'Full-width announcement or callout banner with button.',
  },
  {
    type: 'stats',
    label: 'Stats / Metrics Row',
    description: '4-column key numbers and trust highlights.',
  },
  {
    type: 'testimonials',
    label: 'Testimonials',
    description: 'Quotes from couriers and partner employers.',
  },
  {
    type: 'services_jobs',
    label: 'Services & Jobs',
    description: 'Service cards paired with an interactive job openings list.',
  },
  {
    type: 'benefits',
    label: 'Benefits / Offer',
    description: 'High-contrast two-column benefit rows.',
  },
  {
    type: 'steps_faq',
    label: 'Steps & FAQ',
    description: '3-step onboarding timeline plus expandable FAQ accordion.',
  },
  {
    type: 'reels',
    label: 'Instagram Reels',
    description: 'Horizontal carousel of Instagram Reels with view counts.',
  },
  {
    type: 'apply_form',
    label: 'Application Form',
    description: 'Dynamic WhatsApp & contact form with customizable fields.',
  },
  {
    type: 'hero',
    label: 'Hero Banner',
    description: 'Top hero section with headline, CTAs, and scooter illustration.',
  },
];

export function createSectionFromTemplate(type: SectionType): SiteSection {
  const id = uid(type);
  const base: SiteSection = {
    id,
    type,
    enabled: true,
    showInNav: false,
    navLabel: { en: 'New Section', sr: 'Nova sekcija' },
    theme: 'default',
    title: { en: 'New Section', sr: 'Nova sekcija' },
    subtitle: { en: 'Edit this subtitle in Admin Studio.', sr: 'Izmeni podnaslov u Admin panelu.' },
  };

  switch (type) {
    case 'hero':
      return {
        ...base,
        theme: 'sky',
        badge: { en: 'Serbia • Recruitment', sr: 'Srbija • Zapošljavanje' },
        title: { en: 'Hero Headline', sr: 'Glavni naslov' },
        hero: {
          primaryCtaText: { en: 'Call', sr: 'Pozovi' },
          secondaryCtaText: { en: 'Learn more', sr: 'Saznaj više' },
          secondaryCtaHref: '#work',
          showIllustration: true,
          highlights: [{ en: 'Fast onboarding', sr: 'Brza prijava' }],
        },
      };
    case 'stats':
      return {
        ...base,
        title: { en: 'Our Impact', sr: 'Naši rezultati' },
        stats: {
          items: [
            { id: uid('st'), value: '500+', label: { en: 'Active Couriers', sr: 'Aktivnih dostavljača' } },
            { id: uid('st'), value: '12', label: { en: 'Cities Covered', sr: 'Gradova u Srbiji' } },
            { id: uid('st'), value: '24h', label: { en: 'Fast Response', sr: 'Brz odgovor' } },
            { id: uid('st'), value: '100%', label: { en: 'Legal Contracts', sr: 'Legalni ugovori' } },
          ],
        },
      };
    case 'testimonials':
      return {
        ...base,
        theme: 'soft',
        title: { en: 'What couriers say', sr: 'Šta kažu dostavljači' },
        testimonials: {
          items: [
            {
              id: uid('tst'),
              quote: {
                en: 'Everything was explained clearly before I signed. I started riding in Belgrade within days.',
                sr: 'Sve je bilo jasno objašnjeno pre potpisivanja. Počeo sam da radim u Beogradu za par dana.',
              },
              author: 'Nikola M.',
              role: { en: 'Wolt Courier, Belgrade', sr: 'Wolt dostavljač, Beograd' },
            },
            {
              id: uid('tst'),
              quote: {
                en: 'Great support with documents and platform setup.',
                sr: 'Odlična podrška oko dokumentacije i aktivacije naloga.',
              },
              author: 'Rajesh K.',
              role: { en: 'Glovo Courier, Novi Sad', sr: 'Glovo dostavljač, Novi Sad' },
            },
            {
              id: uid('tst'),
              quote: {
                en: 'Reliable partner when we needed drivers quickly for our fleet.',
                sr: 'Pouzdan partner kada su nam hitno trebali vozači.',
              },
              author: 'Stefan D.',
              role: { en: 'Fleet Partner', sr: 'Partner flote' },
            },
          ],
        },
      };
    case 'custom_cards':
      return {
        ...base,
        theme: 'soft',
        title: { en: 'Featured Highlights', sr: 'Izdvojeno' },
        customCards: {
          columns: 3,
          items: [
            {
              id: uid('crd'),
              badge: { en: 'Belgrade', sr: 'Beograd' },
              title: { en: 'Card Title', sr: 'Naslov kartice' },
              description: {
                en: 'Describe this highlight, city opening, or service.',
                sr: 'Opiši ovu ponudu, grad ili uslugu.',
              },
              linkText: { en: 'Apply now', sr: 'Prijavi se' },
              linkUrl: '#apply',
            },
          ],
        },
      };
    case 'custom_banner':
      return {
        ...base,
        theme: 'gold',
        title: { en: 'Hiring Now in Belgrade & Novi Sad', sr: 'Zapošljavamo u Beogradu i Novom Sadu' },
        customBanner: {
          body: {
            en: 'Immediate openings for bicycle, e-bike, and car couriers. Contact our team today.',
            sr: 'Otvorene pozicije za dostavljače biciklom, e-biciklom i automobilom. Javi se našem timu.',
          },
          ctaText: { en: 'Apply today', sr: 'Prijavi se danas' },
          ctaHref: '#apply',
          align: 'center',
        },
      };
    case 'services_jobs':
      return {
        ...base,
        theme: 'gold',
        servicesJobs: {
          services: [
            {
              id: uid('srv'),
              icon: 'Users',
              title: { en: 'New Service', sr: 'Nova usluga' },
              description: { en: 'Service description', sr: 'Opis usluge' },
            },
          ],
          jobsTitle: { en: 'Open Positions', sr: 'Otvorene pozicije' },
          jobsSubtitle: { en: 'Contact us for details.', sr: 'Kontaktiraj nas za detalje.' },
          jobs: [{ id: uid('job'), name: { en: 'Courier', sr: 'Dostavljač' }, show: true }],
        },
      };
    case 'reels':
      return {
        ...base,
        reels: {
          reels: [],
        },
      };
    case 'benefits':
      return {
        ...base,
        theme: 'ink',
        benefits: {
          items: [
            {
              id: uid('ben'),
              title: { en: 'Key Benefit', sr: 'Glavna prednost' },
              description: { en: 'Explain why this matters.', sr: 'Objasni zašto je ovo važno.' },
            },
          ],
        },
      };
    case 'steps_faq':
      return {
        ...base,
        stepsFaq: {
          steps: [
            {
              id: uid('stp'),
              title: { en: 'Step 1', sr: 'Korak 1' },
              description: { en: 'Describe the first step.', sr: 'Opiši prvi korak.' },
            },
          ],
          faqTitle: { en: 'Frequently Asked Questions', sr: 'Česta pitanja' },
          faqs: [
            {
              id: uid('fq'),
              q: { en: 'Sample question?', sr: 'Primer pitanja?' },
              a: { en: 'Sample answer.', sr: 'Primer odgovora.' },
            },
          ],
        },
      };
    case 'apply_form':
      return {
        ...base,
        theme: 'sky',
        applyForm: {
          submitText: { en: 'Write my message', sr: 'Napiši moju poruku' },
          messageLabel: { en: 'Your message', sr: 'Tvoja poruka' },
          whatsappButtonText: { en: 'Open in WhatsApp', sr: 'Otvori WhatsApp' },
          copyButtonText: { en: 'Copy text', sr: 'Kopiraj tekst' },
          fields: [
            {
              id: uid('fld'),
              key: 'name',
              type: 'text',
              label: { en: 'Your name', sr: 'Ime i prezime' },
              required: true,
              width: 'half',
            },
          ],
        },
      };
  }
}
