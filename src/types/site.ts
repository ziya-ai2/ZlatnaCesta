export type Lang = 'en' | 'sr';

export interface LocalizedText {
  en: string;
  sr: string;
}

export type SectionTheme = 'default' | 'sky' | 'gold' | 'ink' | 'soft';

export type SectionType =
  | 'hero'
  | 'stats'
  | 'services_jobs'
  | 'reels'
  | 'benefits'
  | 'steps_faq'
  | 'testimonials'
  | 'custom_cards'
  | 'custom_banner'
  | 'apply_form';

export interface ServiceItem {
  id: string;
  icon: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface JobItem {
  id: string;
  name: LocalizedText;
  tag?: LocalizedText;
  show: boolean;
}

export interface ReelItem {
  id: string;
  url: string;
  views: string;
  title: LocalizedText;
  cover: string;
  show: boolean;
}

export interface BenefitItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface StepItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface FaqItem {
  id: string;
  q: LocalizedText;
  a: LocalizedText;
}

export interface StatItem {
  id: string;
  value: string;
  label: LocalizedText;
}

export interface TestimonialItem {
  id: string;
  quote: LocalizedText;
  author: string;
  role: LocalizedText;
}

export interface CustomCardItem {
  id: string;
  badge?: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  linkText?: LocalizedText;
  linkUrl?: string;
}

export type FormFieldType = 'text' | 'tel' | 'email' | 'number' | 'select' | 'textarea';

export interface FormFieldOption {
  id: string;
  label: LocalizedText;
}

export interface FormField {
  id: string;
  key: string;
  type: FormFieldType;
  label: LocalizedText;
  placeholder?: LocalizedText;
  required: boolean;
  width: 'half' | 'full';
  useJobsList?: boolean;
  options?: FormFieldOption[];
}

export interface HeroData {
  primaryCtaText: LocalizedText;
  secondaryCtaText: LocalizedText;
  secondaryCtaHref: string;
  showIllustration: boolean;
  highlights: LocalizedText[];
}

export interface ServicesJobsData {
  services: ServiceItem[];
  jobsTitle: LocalizedText;
  jobsSubtitle: LocalizedText;
  jobs: JobItem[];
}

export interface ReelsData {
  reels: ReelItem[];
}

export interface BenefitsData {
  items: BenefitItem[];
}

export interface StepsFaqData {
  steps: StepItem[];
  faqTitle: LocalizedText;
  faqs: FaqItem[];
}

export interface StatsData {
  items: StatItem[];
}

export interface TestimonialsData {
  items: TestimonialItem[];
}

export interface CustomCardsData {
  columns: 2 | 3 | 4;
  items: CustomCardItem[];
}

export interface CustomBannerData {
  body: LocalizedText;
  ctaText: LocalizedText;
  ctaHref: string;
  imageUrl?: string;
  align: 'left' | 'center';
}

export interface ApplyFormData {
  submitText: LocalizedText;
  messageLabel: LocalizedText;
  whatsappButtonText: LocalizedText;
  copyButtonText: LocalizedText;
  fields: FormField[];
}

export interface SiteSection {
  id: string;
  type: SectionType;
  enabled: boolean;
  showInNav: boolean;
  navLabel: LocalizedText;
  theme: SectionTheme;
  badge?: LocalizedText;
  title: LocalizedText;
  subtitle?: LocalizedText;
  hero?: HeroData;
  servicesJobs?: ServicesJobsData;
  reels?: ReelsData;
  benefits?: BenefitsData;
  stepsFaq?: StepsFaqData;
  stats?: StatsData;
  testimonials?: TestimonialsData;
  customCards?: CustomCardsData;
  customBanner?: CustomBannerData;
  applyForm?: ApplyFormData;
}

export interface ThemeConfig {
  presetName: string;
  primary: string;
  accent: string;
  ink: string;
  background: string;
  surface: string;
  headingFont: 'Barlow Condensed' | 'Space Grotesk' | 'Plus Jakarta Sans' | 'Inter';
  bodyFont: 'Barlow' | 'Inter' | 'DM Sans' | 'Plus Jakarta Sans';
  headingItalic: boolean;
  scale: 'compact' | 'normal' | 'large';
  radius: 'sharp' | 'modern' | 'pill';
  buttonStyle: 'solid' | 'outline' | 'pill';
  sectionSpacing: 'compact' | 'comfortable' | 'spacious';
  cardStyle: 'flat' | 'bordered' | 'elevated';
  headerStyle: 'dark' | 'light' | 'glass';
}

export interface SiteSettings {
  brandName: string;
  brandAccent: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  website: string;
  logo: string;
  title: string;
  description: string;
  footerNote: LocalizedText;
}

export interface SiteConfig {
  version: number;
  updatedAt: string;
  settings: SiteSettings;
  theme: ThemeConfig;
  sections: SiteSection[];
}

export interface SiteSnapshot {
  id: string;
  timestamp: string;
  label: string;
  config: SiteConfig;
}
