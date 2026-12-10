import type { CategoryKey, CategoryOption, SiteProfile, WorkCategoryKey, WorkItem } from '@/types/portfolio';

import { reactive } from 'vue';

export const PAGE_SIZE = 12;

export const SITE_PROFILE: SiteProfile = {
  siteName: '林野的软件作品集',
  monogram: '林',
  badgeText: '可运行软件展厅',
  tagline:
    '专注打造解决真实问题的小而美工具与客户端——打开一个链接，看清软件怎么跑、效果如何，以及怎么亲自试一试。',
  mobileTagline: 'Java · Python · 小程序 · 安卓 · 鸿蒙',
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
  { key: 'java', label: 'Java' },
  { key: 'python', label: 'Python' },
  { key: 'miniprogram', label: '小程序' },
  { key: 'android', label: '安卓' },
  { key: 'harmonyos', label: '鸿蒙' },
  { key: 'ui-design', label: '界面设计' },
  { key: '3d-modeling', label: '三维建模' },
];

export const CATEGORY_LABEL_MAP: Record<CategoryKey, string> = {
  all: '全部',
  java: 'Java',
  python: 'Python',
  miniprogram: '小程序',
  android: '安卓',
  harmonyos: '鸿蒙',
  'ui-design': '界面设计',
  '3d-modeling': '三维建模',
};

export function isValidCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CATEGORY_LABEL_MAP, value);
}

export const PORTFOLIO_WORKS = reactive<WorkItem[]>([]);
export async function loadInitialPortfolio() {
  const initial = document.getElementById('published-works')?.textContent;
  const works: WorkItem[] | null = initial ? JSON.parse(initial) : null;
  if (works === null) return refreshPortfolio();
  PORTFOLIO_WORKS.splice(0, PORTFOLIO_WORKS.length, ...works);
}

export async function refreshPortfolio() {
  const response = await fetch(import.meta.env.BASE_URL + 'content/catalog.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('无法读取作品目录');
  const works: WorkItem[] = await response.json();
  PORTFOLIO_WORKS.splice(0, PORTFOLIO_WORKS.length, ...works);
}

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
