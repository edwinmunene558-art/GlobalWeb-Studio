export type ProjectCategory =
  | 'Restaurant'
  | 'Hotel'
  | 'E-commerce'
  | 'Business'
  | 'Cyberpunk & AI';

export type AgentId = 'aretha' | 'vex' | 'nova' | 'kairo';

export type EnquiryStatus = 'new' | 'reviewed' | 'quoted' | 'archived';

export interface StudioSettings {
  businessName: string;
  email: string;
  whatsapp: string;
  location: string;
  hours: string;
  heroBannerUrl?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  priceLabel: string;
  summary: string;
  maskedUrl: string;
  realUrl?: string;
  imagePath?: string;
  features: string[];
  isDemo: boolean;
  published: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectPrivateAccess {
  realUrl: string;
  notes?: string;
  updatedAt?: unknown;
}

export interface EnquiryItem {
  id: string;
  ticketId?: string;
  name: string;
  email: string;
  phone?: string;
  businessType?: string;
  packageSelected?: string;
  projectSlug?: string;
  message: string;
  status: EnquiryStatus;
  userId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AgentLogItem {
  id: string;
  agentId: AgentId;
  prompt: string;
  targetUrl?: string;
  summary: string;
  modelUsed: string;
  status: 'completed' | 'warning' | 'critical';
  userId?: string;
  createdAt?: unknown;
}

export interface SiteAuditMeasurement {
  targetUrl: string;
  httpStatus: number;
  latencyMs: number;
  headers: {
    csp: boolean;
    hsts: boolean;
    xContentTypeOptions: boolean;
    referrerPolicy: boolean;
    xPoweredByHidden: boolean;
  };
  seo: {
    hasTitle: boolean;
    hasMetaDescription: boolean;
    titleText: string;
  };
  findings: string[];
}

export interface AgentRunResult {
  agentId: AgentId;
  agentName: string;
  modelUsed: string;
  failoverUsed: boolean;
  status: 'completed' | 'warning' | 'critical';
  reply: string;
  measurement?: SiteAuditMeasurement;
}

export interface ReviewItem {
  id: string;
  clientName: string;
  businessName: string;
  projectType?: string;
  quote: string;
  rating: number;
  createdAt?: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'gallery'; slug?: string }
  | { page: 'contact'; packageName?: string; projectSlug?: string }
  | { page: 'agents' }
  | { page: 'admin' };
