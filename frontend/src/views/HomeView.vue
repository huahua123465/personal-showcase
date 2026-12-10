<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { CategoryKey } from '@/types/portfolio';
import {
  CATEGORIES,
  PORTFOLIO_WORKS,
  PAGE_SIZE,
  SITE_PROFILE,
  filterWorksByCategory,
  getFeaturedWorks,
  isValidCategoryKey,
} from '@/data/portfolio';
import { consumePendingScrollY, saveListPosition } from '@/composables/useListRestore';
import SiteHeader from '@/components/SiteHeader.vue';
import ContactModal from '@/components/ContactModal.vue';
import FeaturedShowcase from '@/components/FeaturedShowcase.vue';
import CategoryFilterBar from '@/components/CategoryFilterBar.vue';
import WorkCard from '@/components/WorkCard.vue';
import PaginationBar from '@/components/PaginationBar.vue';

const route = useRoute();
const router = useRouter();

const contactOpen = ref(false);
const resultsSectionRef = ref<HTMLElement | null>(null);

const activeCategory = computed<CategoryKey>(() => {
  const raw = route.query.category;
  return isValidCategoryKey(raw) ? raw : 'all';
});

const featuredWorks = computed(() => getFeaturedWorks(PORTFOLIO_WORKS));

const filteredWorks = computed(() => filterWorksByCategory(PORTFOLIO_WORKS, activeCategory.value));

const totalPages = computed(() => Math.max(1, Math.ceil(filteredWorks.value.length / PAGE_SIZE)));

const currentPage = computed(() => {
  const raw = Number(route.query.page);
  if (!Number.isInteger(raw) || raw < 1) return 1;
  return Math.min(raw, totalPages.value);
});

const paginatedWorks = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredWorks.value.slice(start, start + PAGE_SIZE);
});

const categoryCounts = computed<Record<CategoryKey, number>>(() => {
  const counts = {} as Record<CategoryKey, number>;
  for (const cat of CATEGORIES) {
    counts[cat.key] = filterWorksByCategory(PORTFOLIO_WORKS, cat.key).length;
  }
  return counts;
});

function scrollToResults() {
  const el = resultsSectionRef.value;
  if (!el) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
}

async function handleSelectCategory(category: CategoryKey) {
  const query = category === 'all' ? {} : { category };
  await router.replace({ name: 'home', query });
  await nextTick();
  scrollToResults();
}

async function handleChangePage(page: number) {
  const query: Record<string, string> = {};
  if (activeCategory.value !== 'all') {
    query.category = activeCategory.value;
  }
  if (page > 1) {
    query.page = String(page);
  }
  await router.replace({ name: 'home', query });
  await nextTick();
  scrollToResults();
}

function handleOpenWork(slug: string) {
  saveListPosition(route.fullPath, window.scrollY);
  router.push({ name: 'work-detail', params: { slug } });
}

onMounted(async () => {
  document.title = SITE_PROFILE.siteName;
  const pendingY = consumePendingScrollY(route.fullPath);
  if (pendingY !== null) {
    await nextTick();
    requestAnimationFrame(() => {
      window.scrollTo({ top: pendingY, behavior: 'auto' });
    });
  }
});
</script>

<template>
  <div class="portfolio-home">
    <SiteHeader
      :profile="SITE_PROFILE"
      @open-contact="contactOpen = true"
      @browse="scrollToResults"
    />

    <!-- 仅在「全部」视图展示精选作品；无精选时组件内部自动隐藏 -->
    <FeaturedShowcase
      v-if="activeCategory === 'all'"
      :featured-works="featuredWorks"
      @open-work="handleOpenWork"
    />

    <!-- 分类筛选与全部作品结果区 -->
    <section ref="resultsSectionRef" id="works-results" class="space-y-5 scroll-mt-4">
      <CategoryFilterBar
        :active-category="activeCategory"
        :category-counts="categoryCounts"
        @select="handleSelectCategory"
      />

      <!-- 空分类兜底提示 -->
      <div v-if="paginatedWorks.length === 0" class="bento-panel rounded-[28px] p-10 sm:p-12 text-center space-y-3">
        <div
          class="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-lg"
          style="background: var(--site-accent-soft); color: var(--site-accent)"
        >
          ✦
        </div>
        <p class="text-base font-bold">该分类下暂无公开作品</p>
        <p class="text-xs" style="color: var(--site-ink-muted)">
          站主尚未在该分类发布作品，可以先看看其他项目。
        </p>
        <button
          type="button"
          class="btn-gradient-accent text-xs font-semibold px-5 py-2.5 rounded-full"
          @click="handleSelectCategory('all')"
        >
          查看全部作品
        </button>
      </div>

      <!-- 作品网格（桌面 3 列 / 平板 2 列 / 手机 1 列） -->
      <div v-else class="catalog-grid">
        <WorkCard
          v-for="work in paginatedWorks"
          :key="work.id"
          :work="work"
          @open-work="handleOpenWork"
        />
      </div>

      <PaginationBar
        :current-page="currentPage"
        :total-pages="totalPages"
        @change-page="handleChangePage"
      />
    </section>

    <footer
      class="mt-12 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs border-t"
      style="border-color: var(--site-border); color: var(--site-ink-muted)"
    >
      <span>{{ SITE_PROFILE.siteName }}</span>
    </footer>

    <ContactModal :open="contactOpen" :profile="SITE_PROFILE" @close="contactOpen = false" />
  </div>
</template>

<style scoped>
.portfolio-home { max-width: 1320px; margin: auto; padding: 0 clamp(16px, 4.5vw, 64px) 32px; }
.catalog-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px 22px; }
#works-results { margin-top: 30px; }
@media (max-width: 940px) { .catalog-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 720px) { .catalog-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 14px; } }
@media (max-width: 360px) { .catalog-grid { grid-template-columns: 1fr; } }
</style>
