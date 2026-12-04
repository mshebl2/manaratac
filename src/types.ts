export type Lang = 'ar' | 'en';

export interface SocialLinks {
  whatsapp?: string;
  instagram?: string;
  twitter?: string;
  snapchat?: string;
  tiktok?: string;
  facebook?: string;
  youtube?: string;
  linkedin?: string;
}

export interface SiteSettings {
  site_short_name: string;
  site_full_name: string;
  slogan: string;
  top_bar_badge: string;
  logo_url: string;
  phone: string;
  secondary_phone: string;
  whatsapp: string;
  email: string;
  address: string;
  working_hours: string;
  working_hours_short: string;
  friday_status: string;
  footer_description: string;
  copyright_text: string;
  developer_credit: string;
  hero_quote: string;
  hero_interval_ms: number;
  social_links: SocialLinks;
  warranty_exec: string;
  warranty_visits: string;
  warranty_devices: string;
  warranty_excl: string;
  // English equivalents
  site_short_name_en: string;
  site_full_name_en: string;
  slogan_en: string;
  top_bar_badge_en: string;
  address_en: string;
  working_hours_en: string;
  working_hours_short_en: string;
  friday_status_en: string;
  footer_description_en: string;
  copyright_text_en: string;
  developer_credit_en: string;
  hero_quote_en: string;
  warranty_exec_en: string;
  warranty_visits_en: string;
  warranty_devices_en: string;
  warranty_excl_en: string;
}

export interface HeroBackground {
  id: number;
  title: string;
  subtitle: string;
  image_url: string;
  active: number;
  sort_order: number;
}

export interface SitePage {
  id: string;
  name: string;
  route: string;
  status: string;
  title: string;
  badge: string;
  h1: string;
  subtitle: string;
  image_url: string;
  name_en?: string;
  title_en?: string;
  badge_en?: string;
  h1_en?: string;
  subtitle_en?: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  category: 'hvac' | 'electrical' | string;
  short_label: string;
  title: string;
  description: string;
  features: string[];
  short_label_en?: string;
  title_en?: string;
  description_en?: string;
  features_en?: string[];
  image_url: string;
  active: number;
  sort_order: number;
}

export interface TechnicalSpec {
  id: number;
  group_name: 'duct' | 'electrical' | string;
  text: string;
  text_en?: string;
  sort_order: number;
}

export interface ProjectItem {
  id: number;
  title: string;
  label: string;
  description: string;
  title_en?: string;
  label_en?: string;
  description_en?: string;
  category: string;
  image_url: string;
  active: number;
  sort_order: number;
}

export interface WhyUsItem {
  id: number;
  title: string;
  description: string;
  title_en?: string;
  description_en?: string;
  sort_order: number;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  question_en?: string;
  answer_en?: string;
  sort_order: number;
}

export interface MediaItem {
  id: number;
  label: string;
  filename: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  is_seed: number;
}

export interface ServiceRequestItem {
  id: number;
  ref_code: string;
  type: string;
  name: string;
  phone: string;
  company_name: string;
  email: string;
  city: string;
  district: string;
  service: string;
  facility: string;
  project_area: string;
  preferred_date: string;
  details: string;
  attachments: Array<{ name: string; url: string; size: number }>;
  status: string;
  notes: string;
  created_at: string;
}

export interface ContactMessageItem {
  id: number;
  name: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export interface ReviewItem {
  id: number;
  customer_name: string;
  role_or_city: string;
  rating: number;
  comment: string;
  customer_name_en?: string;
  role_or_city_en?: string;
  comment_en?: string;
  status: string;
  created_at: string;
}

export interface BootstrapData {
  settings: SiteSettings;
  heroBackgrounds: HeroBackground[];
  pages: SitePage[];
  services: ServiceItem[];
  specs: TechnicalSpec[];
  projects: ProjectItem[];
  whyUs: WhyUsItem[];
  faqs: FaqItem[];
  reviews: ReviewItem[];
}
