import type { CategoryKey, CategoryOption, SiteProfile, WorkCategoryKey, WorkItem } from '@/types/portfolio';

import { MODEL_WORKS } from './modelWorks';
import { DESIGN_WORKS } from './designWorks';

export const PAGE_SIZE = 12;

export const SITE_PROFILE: SiteProfile = {
  siteName: '林野的作品集',
  monogram: '林',
  badgeText: '个人作品集',
  tagline:
    '浏览界面设计与三维建模作品。',
  mobileTagline: '界面设计 · 三维建模',
  contactLinks: [
    {
      label: 'GitHub 主页',
      value: 'github.com/huahua123465',
      url: 'https://github.com/huahua123465',
    },
    {
      label: '联系邮箱',
      value: 'hello@works.example.dev',
      url: 'mailto:hello@works.example.dev',
    },
  ],
};

export const CATEGORIES: CategoryOption[] = [
  { key: 'all', label: '全部' },
  { key: 'ui-design', label: '界面设计' },
  { key: '3d-modeling', label: '三维建模' },
];

export const CATEGORY_LABEL_MAP: Record<CategoryKey, string> = {
  all: '全部',
  'ui-design': '界面设计',
  '3d-modeling': '三维建模',
};

export function isValidCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CATEGORY_LABEL_MAP, value);
}

export const PORTFOLIO_WORKS = [...DESIGN_WORKS, ...MODEL_WORKS];

/** 未填写发布日期的本地作品按 ID 排列在前，其余按发布日期倒序。 */
export function sortWorksByPublishDesc(works: WorkItem[]): WorkItem[] {
  return [...works].sort((a, b) => {
    const timeDiff = (b.firstPublishedAt ? Date.parse(b.firstPublishedAt) : Number.MAX_SAFE_INTEGER) -
      (a.firstPublishedAt ? Date.parse(a.firstPublishedAt) : Number.MAX_SAFE_INTEGER);
    if (timeDiff !== 0) return timeDiff;
    return b.id - a.id;
  });
}

export function getFeaturedWorks(works: WorkItem[]): WorkItem[] {
  return works
    .filter((w) => w.featuredOrder !== null)
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
    .slice(0, 3);
}

export function filterWorksByCategory(works: WorkItem[], category: CategoryKey): WorkItem[] {
  const sorted = sortWorksByPublishDesc(works);
  if (category === 'all') return sorted;
  return sorted.filter((w) => w.categories.includes(category as WorkCategoryKey));
}

export function findWorkBySlug(slug: string): WorkItem | undefined {
  return PORTFOLIO_WORKS.find((w) => w.slug === slug);
}
