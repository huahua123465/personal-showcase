export type CategoryKey = 'all' | 'java' | 'python' | 'miniprogram' | 'android' | 'harmonyos';

export type WorkCategoryKey = Exclude<CategoryKey, 'all'>;

export interface CategoryOption {
  key: CategoryKey;
  label: string;
}

export interface ContactLink {
  label: string;
  value: string;
  url?: string;
}

export interface SiteProfile {
  siteName: string;
  monogram: string;
  badgeText: string;
  tagline: string;
  mobileTagline: string;
  contactLinks: ContactLink[];
}

export interface WorkScreenshot {
  id: string;
  title: string;
  caption: string;
  aspectRatio: string;
  sceneKey: string;
  imageUrl?: string;
  cropPosition?: string;
}

export type WorkEntryType = 'online' | 'video' | 'source' | 'download';

export interface WorkAttachmentInfo {
  filename: string;
  version: string;
  platform: string;
  sizeText: string;
  isPublic: boolean;
}

export interface WorkEntry {
  id: string;
  type: WorkEntryType;
  label: string;
  isPrimary?: boolean;
  url?: string;
  qrLabel?: string;
  attachment?: WorkAttachmentInfo;
}

export type WorkArchetype =
  | 'mobile-portrait'
  | 'before-after'
  | 'desktop-ui'
  | 'miniprogram'
  | 'harmony-widgets'
  | 'terminal';

export interface BeforeAfterComparison {
  beforeTitle: string;
  beforePath: string;
  beforeLines: string[];
  afterTitle: string;
  afterPath: string;
  afterLines: string[];
  summaryNote: string;
}

export interface WorkItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  categories: WorkCategoryKey[];
  featuredOrder: number | null;
  firstPublishedAt: string;
  updatedAt: string;
  archetype: WorkArchetype;
  coverMatGradient: string;
  coverCropPosition: string;
  coverSceneKey: string;
  coverImageUrl?: string;
  whatItDoes: string;
  howToTry: string;
  implementationNotes?: string;
  techStack?: string[];
  devReflections?: string;
  miniProgramSteps?: string[];
  beforeAfterData?: BeforeAfterComparison;
  screenshots: WorkScreenshot[];
  entries: WorkEntry[];
}
