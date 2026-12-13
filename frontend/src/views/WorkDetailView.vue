<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { WorkCategoryKey, WorkEntry } from '@/types/portfolio';
import { CATEGORY_LABEL_MAP, SITE_PROFILE, findWorkBySlug } from '@/data/portfolio';
import { readSavedListState } from '@/composables/useListRestore';
import WorkScenePreview from '@/components/WorkScenePreview.vue';
import SiteHeader from '@/components/SiteHeader.vue';
import ContactModal from '@/components/ContactModal.vue';
import ProjectArt from '@/components/ProjectArt.vue';
import ScreenshotLightbox from '@/components/ScreenshotLightbox.vue';

const props = defineProps<{
  slug?: string;
}>();

const route = useRoute();
const router = useRouter();

const currentSlug = computed(() => props.slug ?? String(route.params.slug ?? ''));
const work = computed(() => findWorkBySlug(currentSlug.value));

const isModel = computed(() => work.value?.categories.includes('3d-modeling'));
const isDesign = computed(() => work.value?.categories.includes('ui-design'));
const hasGalleryCover = computed(() => isDesign.value || isModel.value);
const lightboxOpen = ref(false);
const lightboxIndex = ref(0);
const lastTriggerElement = ref<HTMLElement | null>(null);
const shareText = ref('复制链接');
const gallerySection = ref<HTMLElement>();
const contactOpen = ref(false);
const entryFeedback = ref('');
const diffViewMode = ref<'split' | 'before' | 'after'>('split');

const primaryEntry = computed<WorkEntry | undefined>(() => {
  const entries = work.value?.entries ?? [];
  return entries.find((e) => e.isPrimary) ?? entries[0];
});

const secondaryEntries = computed<WorkEntry[]>(() => {
  const entries = work.value?.entries ?? [];
  if (!primaryEntry.value) return [];
  return entries.filter((e) => e.id !== primaryEntry.value?.id);
});

const coverIndex = computed(() => Math.max(0, work.value?.screenshots.findIndex(s => s.imageUrl === work.value?.coverImageUrl) ?? 0));
const leadScreenshot = computed(() => work.value?.screenshots[coverIndex.value]);
const group = ref('');
const groups = computed(() => [...new Set(work.value?.screenshots.map(s => s.group).filter(Boolean))]);
const gallery = computed(() => (work.value?.screenshots ?? []).filter(shot => !group.value || group.value === shot.group));
watch([currentSlug, groups], () => {
  if (!groups.value.includes(group.value)) group.value = '';
  if (lightboxIndex.value >= gallery.value.length) lightboxIndex.value = 0;
});

function updatePageTitle() {
  if (work.value) {
    document.title = `${work.value.title} · ${SITE_PROFILE.siteName}`;
  } else {
    document.title = `未找到作品 · ${SITE_PROFILE.siteName}`;
  }
}

watch(work, updatePageTitle, { immediate: true });

onMounted(() => {
  updatePageTitle();
});

function toTop() {
  window.scrollTo(0, 0);
}

function goBackToList() {
  const saved = readSavedListState();
  if (saved?.fullPath) {
    router.push(saved.fullPath);
  } else {
    router.push({ name: 'home' });
  }
}

function goToCategory(category: WorkCategoryKey) {
  router.push({ name: 'home', query: { category } });
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(window.location.href);
    shareText.value = '链接已复制';
  } catch {
    shareText.value = '请复制地址栏网址';
  }
  window.setTimeout(() => { shareText.value = '复制链接'; }, 2000);
}

function openCover(event: MouseEvent) {
  group.value = '';
  openLightbox(coverIndex.value, event);
}

function openLightbox(index: number, event?: MouseEvent) {
  lastTriggerElement.value = (event?.currentTarget as HTMLElement | null) ?? null;
  lightboxIndex.value = index;
  lightboxOpen.value = true;
}

async function closeLightbox() {
  lightboxOpen.value = false;
  await nextTick();
  lastTriggerElement.value?.focus?.();
}

function triggerEntry(entry: WorkEntry) {
  entryFeedback.value = '';
  if (entry.url) {
    window.open(entry.url, '_blank', 'noopener,noreferrer');
    return;
  }
  if (entry.type === 'download' && entry.attachment) {
    entryFeedback.value = `原型演示提示：正式上线接入 Django 后，此处将校验公开状态并下载「${entry.attachment.filename}」（${entry.attachment.version} · ${entry.attachment.sizeText}）。`;
    return;
  }
  if (entry.qrLabel) {
    entryFeedback.value = `请使用微信扫描下方「${entry.qrLabel}」进入体验（当前为原型占位）。`;
  }
}

function formatDate(iso: string): string {
  return iso.slice(0, 10);
}
</script>

<template>
  <div class="portfolio-page">
    <SiteHeader :profile="SITE_PROFILE" detail @browse="goBackToList" @open-contact="contactOpen = true" />
    <ContactModal :open="contactOpen" :profile="SITE_PROFILE" @close="contactOpen = false" />
    <!-- 未找到作品兜底 -->
    <div v-if="!work" class="bento-panel rounded-[28px] p-10 sm:p-14 text-center space-y-4">
      <div
        class="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-lg"
        style="background: var(--site-accent-soft); color: var(--site-accent)"
      >
        ?
      </div>
      <h1 class="text-xl font-bold">未找到该作品</h1>
      <p class="text-sm" style="color: var(--site-ink-secondary)">
        该链接对应的作品可能已下架或不存在。
      </p>
      <button
        type="button"
        class="btn-gradient-accent text-xs font-semibold px-5 py-2.5 rounded-full"
        @click="router.push({ name: 'home' })"
      >
        查看全部作品
      </button>
    </div>

    <!-- 作品完整详情 -->
    <template v-else>
      <section class="overview">
        <div class="intro">
          <div class="meta">
            <button v-for="cat in work.categories" :key="cat" @click="goToCategory(cat)">{{ CATEGORY_LABEL_MAP[cat] }}</button>
            <span v-for="tool in work.techStack" :key="tool">{{ tool }}</span>
            <time v-if="work.firstPublishedAt">{{ formatDate(work.firstPublishedAt) }}</time>
          </div>
          <h1>{{ work.title }}</h1>
          <p>{{ work.summary }}</p>
          <div class="notes">
            <h2>{{ hasGalleryCover ? '作品介绍' : '功能介绍' }}</h2>
            <p>{{ work.whatItDoes }}</p>
            <template v-if="work.implementationNotes">
              <h2>{{ isModel ? '建模过程' : isDesign ? '设计过程' : '实现思路' }}</h2>
              <p>{{ work.implementationNotes }}</p>
            </template>
            <template v-if="work.devReflections">
              <h2>开发心得</h2>
              <p>{{ work.devReflections }}</p>
            </template>
          </div>
          <div class="actions">
            <button v-if="primaryEntry" @click="triggerEntry(primaryEntry)">{{ primaryEntry.label }} ↗</button>
            <button v-if="gallery.length" @click="gallerySection?.scrollIntoView()">浏览图集 ↓</button>
            <button aria-live="polite" @click="copyShareLink">{{ shareText }}</button>
          </div>
          <p v-if="entryFeedback" role="status">{{ entryFeedback }}</p>
        </div>
        <button v-if="leadScreenshot" type="button" class="cover" aria-label="查看封面原图" @click="openCover">
          <ProjectArt :work="work" />
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7">
            <path d="M11 16v-5h5M20 11h5v5M25 20v5h-5M16 25h-5v-5"/>
          </svg>
        </button>
      </section>

      <section id="gallery" ref="gallerySection">
        <div v-if="work.screenshots.length" class="toolbar">
          <h2>{{ isModel ? '模型图集' : isDesign ? '设计图集' : '作品图集' }}<sup>{{ gallery.length }}</sup></h2>
          <div v-if="groups.length > 1" role="group" aria-label="筛选图集">
            <button v-for="item in ['', ...groups]" :key="item || 'all'" type="button"
              :aria-pressed="item === group" @click="group = item || ''">{{ item || '全部' }}</button>
          </div>
        </div>

        <!-- Java / Python 工具专属：输入与输出并排对比（窄屏自动上下排列） -->
        <div v-if="work.beforeAfterData" class="bento-panel rounded-[26px] p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold">{{ work.beforeAfterData.summaryNote }}</h3>
              <p class="text-xs" style="color: var(--site-ink-muted)">
                输入与输出对比演示（窄屏按操作顺序上下排列）
              </p>
            </div>
            <div
              class="inline-flex p-0.5 rounded-full border"
              style="background: var(--site-surface-muted); border-color: var(--site-border)"
            >
              <button
                type="button"
                class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                :style="
                  diffViewMode === 'split'
                    ? 'background: var(--site-accent); color: var(--site-accent-ink);'
                    : 'color: var(--site-ink-secondary);'
                "
                @click="diffViewMode = 'split'"
              >
                并排对照
              </button>
              <button
                type="button"
                class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                :style="
                  diffViewMode === 'before'
                    ? 'background: #e11d48; color: #ffffff;'
                    : 'color: var(--site-ink-secondary);'
                "
                @click="diffViewMode = 'before'"
              >
                仅整理前
              </button>
              <button
                type="button"
                class="px-3 py-1 rounded-full text-xs font-medium transition-colors"
                :style="
                  diffViewMode === 'after'
                    ? 'background: #099268; color: #ffffff;'
                    : 'color: var(--site-ink-secondary);'
                "
                @click="diffViewMode = 'after'"
              >
                仅整理后
              </button>
            </div>
          </div>

          <div
            class="grid gap-4"
            :class="diffViewMode === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'"
          >
            <div
              v-if="diffViewMode !== 'after'"
              class="rounded-2xl border p-4 space-y-2.5 bg-rose-50/40 border-rose-200/70"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-rose-700">
                  {{ work.beforeAfterData.beforeTitle }}
                </span>
                <span class="text-xs font-mono text-rose-500">
                  {{ work.beforeAfterData.beforePath }}
                </span>
              </div>
              <ul class="space-y-1.5 font-mono text-xs text-slate-700">
                <li
                  v-for="line in work.beforeAfterData.beforeLines"
                  :key="line"
                  class="px-2.5 py-1.5 rounded-lg bg-white/90 border border-rose-100 truncate"
                >
                  {{ line }}
                </li>
              </ul>
            </div>

            <div
              v-if="diffViewMode !== 'before'"
              class="rounded-2xl border p-4 space-y-2.5 bg-emerald-50/45 border-emerald-200/70"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-emerald-700">
                  {{ work.beforeAfterData.afterTitle }}
                </span>
                <span class="text-xs font-mono text-emerald-600">
                  {{ work.beforeAfterData.afterPath }}
                </span>
              </div>
              <ul class="space-y-1.5 font-mono text-xs text-slate-800">
                <li
                  v-for="line in work.beforeAfterData.afterLines"
                  :key="line"
                  class="px-2.5 py-1.5 rounded-lg bg-white/90 border border-emerald-100 truncate"
                >
                  {{ line }}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 小程序专属：操作步骤与小程序码 -->
        <div v-if="work.miniProgramSteps?.length" class="bento-panel rounded-[26px] p-5 sm:p-6">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div class="md:col-span-8 space-y-3">
              <h3 class="text-sm font-bold">小程序使用步骤</h3>
              <ol class="space-y-2">
                <li
                  v-for="(step, idx) in work.miniProgramSteps"
                  :key="step"
                  class="flex items-start gap-2.5 text-xs sm:text-sm"
                  style="color: var(--site-ink-secondary)"
                >
                  <span
                    class="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                    style="background: var(--site-accent-soft); color: var(--site-accent)"
                  >
                    {{ idx + 1 }}
                  </span>
                  <span>{{ step }}</span>
                </li>
              </ol>
            </div>
            <div
              class="md:col-span-4 rounded-2xl p-4 border flex flex-col items-center justify-center gap-2 text-center"
              style="background: var(--site-surface-muted); border-color: var(--site-border)"
            >
              <div
                class="w-20 h-20 rounded-full border-2 border-dashed border-emerald-500 bg-emerald-50 flex items-center justify-center"
              >
                <div class="w-8 h-8 rounded-lg bg-emerald-600"></div>
              </div>
              <span class="text-xs font-semibold">微信扫码体验（示例码）</span>
            </div>
          </div>
        </div>

        <div class="gallery" :class="{ wide: !isDesign }">
          <article v-for="(shot, idx) in gallery" :key="shot.id">
            <button type="button" :aria-label="'放大查看' + shot.title"
              :style="{ background: work.coverMatGradient, aspectRatio: shot.aspectRatio }"
              @click="openLightbox(idx, $event)">
              <WorkScenePreview :scene-key="shot.sceneKey" :image-url="shot.imageUrl" :alt="shot.title"
                :archive-diff-mode="diffViewMode === 'before' ? 'before' : 'after'"
                :priority="idx === 0" preserve-ratio />
            </button>
            <h3>{{ shot.title }}</h3>
            <p v-if="shot.caption && shot.caption !== shot.title">{{ shot.caption }}</p>
          </article>
        </div>
      </section>

      <!-- 正文 3：我怎么试（优先入口外的其余入口 + 附件信息） -->
      <section v-if="work.howToTry || work.entries.length" class="bento-panel rounded-[26px] p-5 sm:p-6 space-y-4">
        <h2 class="text-base font-bold tracking-tight" style="color: var(--site-accent)">
          我怎么试
        </h2>
        <p class="text-sm leading-relaxed" style="color: var(--site-ink-secondary)">
          {{ work.howToTry }}
        </p>

        <div v-if="work.entries.length > 0" class="pt-1 flex flex-wrap items-center gap-2.5">
          <button
            v-if="primaryEntry"
            type="button"
            class="btn-gradient-accent text-xs font-semibold px-4 py-2 rounded-full"
            @click="triggerEntry(primaryEntry)"
          >
            {{ primaryEntry.label }} ↗
          </button>

          <button
            v-for="entry in secondaryEntries"
            :key="entry.id"
            type="button"
            class="text-xs font-medium px-4 py-2 rounded-full border transition-opacity hover:opacity-80"
            style="background: var(--site-surface); border-color: var(--site-border); color: var(--site-ink)"
            @click="triggerEntry(entry)"
          >
            {{ entry.label }}
            <span v-if="entry.attachment" class="opacity-70">
              ({{ entry.attachment.version }} · {{ entry.attachment.sizeText }})
            </span>
          </button>
        </div>
        <div
          v-else
          class="text-xs px-3.5 py-2.5 rounded-xl"
          style="background: var(--site-surface-muted); color: var(--site-ink-muted)"
        >
          该作品当前以完整运行图集形式展示，暂未开放外部体验或下载链接。
        </div>
      </section>

      <footer>
        <button type="button" @click="goBackToList">← 返回作品集</button>
        <button @click="toTop">回到顶部 ↑</button>
      </footer>

      <ScreenshotLightbox
        :open="lightboxOpen"
        :work-title="work.title"
        :mat-gradient="work.coverMatGradient"
        :screenshots="gallery"
        :current-index="lightboxIndex"
        :archive-diff-mode="diffViewMode === 'before' ? 'before' : 'after'"
        @close="closeLightbox"
        @update-index="lightboxIndex = $event"
      />
    </template>
  </div>
</template>

<style scoped>
.overview { display: grid; grid-template-columns: 1fr 1.12fr; gap: 6%; align-items: center; padding: 32px 0 48px; border-top: 1px solid #e3e7eb; }
.meta, .actions, .toolbar, .toolbar div, footer { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
.meta { color: #556981; font-size: 13px; }
.meta button { color: #234b75; background: #eef4fa; border-radius: 40px; padding: 6px 12px; }
.meta span + span::before { content: '·'; margin-right: 8px; }
h1 { font-weight: bold; font-size: clamp(26px, 2.8vw, 38px); line-height: 1.35; margin: 18px 0 10px; overflow-wrap: anywhere; }
.intro > p { color: #415571; font-size: 15px; line-height: 1.7; }
.notes h2 { font-size: 16px; margin: 20px 0 7px; font-weight: 650; }
.notes p { line-height: 1.85; color: #536175; font-size: 14px; }
.actions { margin-top: 26px; }
.actions > *, .toolbar button { padding: 10px 18px; border-radius: 24px; font-size: 14px; }
.actions > * { border: 1px solid #d6dee8; }
.actions > :first-child, .toolbar [aria-pressed=true] { background: #192c44; color: white; border-color: #192c44; }
.actions > :hover, .meta button:hover, .toolbar button:hover { background: #295381; color: white; }
.cover { position: relative; width: 100%; aspect-ratio: 1.36; overflow: hidden; border-radius: 18px; cursor: zoom-in; }
.cover svg { position: absolute; right: 14px; bottom: 14px; background: #ffffffde; border-radius: 50%; }
.toolbar, footer { justify-content: space-between; border-top: 1px solid #e3e7eb; padding: 26px 0; }
.toolbar h2 { font-size: 25px; font-weight: bold; }
sup { font: 500 13px/1 sans-serif; margin-left: 8px; color: #657184; }
.toolbar div { gap: 4px; color: #5d697b; }
.gallery { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 30px 20px; }
.gallery.wide { grid-template-columns: repeat(2,minmax(0,1fr)); }
.gallery button { display: block; width: 100%; overflow: hidden; border-radius: 12px; cursor: zoom-in; max-height: 46vw; }
.gallery h3 { margin: 12px 0 4px; font-size: 15px; font-weight: 600; }
.gallery p, footer { font-size: 13px; color: #617087; }
footer { margin-top: 50px; }
@media(max-width: 960px) {
  .overview { gap: 4%; }
  .gallery { grid-template-columns: repeat(3,minmax(0,1fr)); }
  .gallery button { max-height: 64vw; }
}
@media(max-width: 800px) {
  .overview { display: flex; flex-direction: column; align-items: stretch; gap: 26px; padding: 20px 0 32px; }
  .cover { order: -1; }
}
@media(max-width: 700px) {
  .toolbar { padding: 20px 0 16px; }
  .toolbar h2 { font-size: 21px; }
  .toolbar button { padding: 8px 12px; font-size: 13px; }
  .gallery { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 20px 12px; }
  .gallery.wide { grid-template-columns: 1fr; }
  .gallery button { max-height: 99vw; }
}
</style>
