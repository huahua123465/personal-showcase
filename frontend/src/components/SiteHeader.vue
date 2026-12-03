<script setup lang="ts">
import type { CategoryKey, SiteProfile } from '@/types/portfolio';
import { CATEGORIES } from '@/data/mockPortfolio';

defineProps<{
  profile: SiteProfile;
  totalWorks: number;
}>();

const emit = defineEmits<{
  openContact: [];
  selectCategory: [category: CategoryKey];
}>();

const quickCategories = CATEGORIES.filter((c) => c.key !== 'all');
</script>

<template>
  <!-- 手机端紧凑头部：确保首屏立即露出精选作品主图 -->
  <header class="sm:hidden bento-panel rounded-[22px] p-3.5 flex items-center justify-between gap-3">
    <div class="flex items-center gap-3 min-w-0">
      <div
        class="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold shrink-0 shadow-sm"
        style="
          background: linear-gradient(135deg, var(--site-accent-end), var(--site-accent));
          color: var(--site-accent-ink);
        "
      >
        {{ profile.monogram }}
      </div>
      <div class="min-w-0 space-y-0.5">
        <div class="flex items-center gap-1.5">
          <h1 class="text-sm font-bold tracking-tight truncate">{{ profile.siteName }}</h1>
          <span class="live-dot w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
        </div>
        <p class="text-xs truncate" style="color: var(--site-ink-secondary)">
          {{ profile.mobileTagline }}
        </p>
      </div>
    </div>
    <button
      type="button"
      class="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors hover:opacity-80"
      style="background: var(--site-surface-muted); border-color: var(--site-border); color: var(--site-ink)"
      @click="emit('openContact')"
    >
      联系
    </button>
  </header>

  <!-- 桌面与平板 Bento 简介栏 -->
  <header class="hidden sm:grid grid-cols-12 gap-5 items-stretch">
    <div class="col-span-12 lg:col-span-8 bento-panel rounded-[28px] p-6 flex items-center gap-5">
      <div
        class="w-14 h-14 rounded-[20px] flex items-center justify-center text-xl font-bold shrink-0 shadow-md"
        style="
          background: linear-gradient(135deg, var(--site-accent-end), var(--site-accent));
          color: var(--site-accent-ink);
        "
      >
        {{ profile.monogram }}
      </div>
      <div class="space-y-1.5 min-w-0">
        <div class="flex items-center gap-2.5 flex-wrap">
          <h1 class="text-2xl font-bold tracking-tight" style="letter-spacing: -0.025em">
            {{ profile.siteName }}
          </h1>
          <span
            class="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full"
            style="background: var(--site-accent-soft); color: var(--site-accent)"
          >
            <span class="live-dot w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            {{ profile.badgeText }}
          </span>
        </div>
        <p class="text-sm leading-relaxed" style="color: var(--site-ink-secondary)">
          {{ profile.tagline }}
        </p>
      </div>
    </div>

    <div class="col-span-12 lg:col-span-4 bento-panel rounded-[28px] p-5 flex flex-col justify-between gap-3">
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="cat in quickCategories"
          :key="cat.key"
          type="button"
          class="text-xs px-2.5 py-1 rounded-full font-medium transition-colors hover:opacity-80"
          style="background: var(--site-surface-muted); color: var(--site-ink-secondary)"
          @click="emit('selectCategory', cat.key)"
        >
          {{ cat.label }}
        </button>
      </div>
      <div
        class="flex items-center justify-between pt-2 border-t"
        style="border-color: var(--site-border)"
      >
        <span class="text-xs font-medium" style="color: var(--site-ink-muted)">
          共 {{ totalWorks }} 件公开作品
        </span>
        <button
          type="button"
          class="text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-colors hover:opacity-80"
          style="background: var(--site-surface); border-color: var(--site-border); color: var(--site-ink)"
          @click="emit('openContact')"
        >
          GitHub / 联系 ↗
        </button>
      </div>
    </div>
  </header>
</template>
