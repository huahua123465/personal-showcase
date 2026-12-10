<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { WorkCategoryKey, WorkEntry } from '@/types/portfolio';
import { CATEGORY_LABEL_MAP, SITE_PROFILE, findWorkBySlug } from '@/data/portfolio';
import { readSavedListState } from '@/composables/useListRestore';
import WorkScenePreview from '@/components/WorkScenePreview.vue';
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
const copied = ref(false);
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
const gallery = computed(() => (work.value?.screenshots ?? []).map((shot, index) => ({ shot, index }))
  .filter(({ shot }) => !group.value || group.value === shot.group));
watch(currentSlug, () => { group.value = ''; });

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
    await navigator.clipboard?.writeText(window.location.href);
  } catch {
    // 剪贴板权限受限时仍给与视觉反馈
  }
  copied.value = true;
  window.setTimeout(() => {
    copied.value = false;
  }, 1800);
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
  <div class="max-w-[1040px] mx-auto px-4 sm:px-8 py-5 sm:py-9 space-y-6">
    <!-- 顶部返回与固定地址栏 -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        class="bento-panel inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold hover:opacity-85 transition-opacity"
        @click="goBackToList"
      >
        <span>←</span>
        <span>返回作品列表</span>
      </button>

      <button
        v-if="work"
        type="button"
        class="bento-panel px-3.5 py-2 rounded-full text-xs font-mono transition-opacity hover:opacity-85 truncate max-w-full"
        style="color: var(--site-ink-secondary)"
        @click="copyShareLink"
      >
        {{ copied ? `✓ 已复制分享链接 /works/${work.slug}` : `🔗 /works/${work.slug}` }}
      </button>
    </div>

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
      <!-- 详情开头：标题、用途、分类、主图与优先体验入口 -->
      <header class="bento-panel rounded-[28px] p-4 sm:p-6 space-y-5">
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div class="space-y-2.5 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="cat in work.categories"
                :key="cat"
                type="button"
                class="text-xs px-2.5 py-0.5 rounded-full font-semibold transition-opacity hover:opacity-80"
                style="background: var(--site-accent-soft); color: var(--site-accent)"
                @click="goToCategory(cat)"
              >
                {{ CATEGORY_LABEL_MAP[cat] }}
              </button>
              <span v-if="work.firstPublishedAt" class="text-xs ml-1" style="color: var(--site-ink-muted)">
                首次发布于 {{ formatDate(work.firstPublishedAt) }}
              </span>
            </div>

            <h1 class="text-2xl sm:text-3xl font-bold tracking-tight" style="letter-spacing: -0.025em">
              {{ work.title }}
            </h1>
            <p class="text-sm sm:text-base leading-relaxed" style="color: var(--site-ink-secondary)">
              {{ work.summary }}
            </p>
          </div>

          <div
            v-if="primaryEntry"
            class="flex flex-col items-start md:items-end gap-1.5 shrink-0"
          >
            <button
              type="button"
              class="btn-gradient-accent text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full"
              @click="triggerEntry(primaryEntry)"
            >
              {{ primaryEntry.label }} ↗
            </button>
            <span v-if="primaryEntry.attachment" class="text-xs" style="color: var(--site-ink-muted)">
              {{ primaryEntry.attachment.version }} · {{ primaryEntry.attachment.platform }} ·
              {{ primaryEntry.attachment.sizeText }}
            </span>
            <span v-else-if="primaryEntry.qrLabel" class="text-xs" style="color: var(--site-ink-muted)">
              {{ primaryEntry.qrLabel }}
            </span>
          </div>
        </div>

        <!-- 主图展示（点击可打开灯箱） -->
        <button
          v-if="leadScreenshot"
          type="button"
          class="group relative block w-full aspect-[16/10] rounded-[20px] overflow-hidden text-left focus:outline-none focus:ring-2"
          :style="{ background: work.coverMatGradient }"
          @click="openLightbox(coverIndex, $event)"
        >
          <WorkScenePreview
            :scene-key="leadScreenshot.sceneKey"
            :image-url="leadScreenshot.imageUrl"
            :alt="leadScreenshot.title"
            :archive-diff-mode="diffViewMode === 'before' ? 'before' : 'after'"
            size="modal"
            :priority="true"
            :preserve-ratio="true"
          />
          <span
            class="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-slate-900/75 text-white text-xs font-medium backdrop-blur-sm transition-transform group-hover:scale-105"
          >
            点击查看大图 🔍
          </span>
        </button>

        <div
          v-if="entryFeedback"
          class="rounded-2xl px-4 py-3 text-xs font-medium"
          style="background: var(--site-accent-soft); color: var(--site-accent)"
        >
          {{ entryFeedback }}
        </div>
      </header>

      <!-- 正文 1：它能做什么 -->
      <section class="bento-panel rounded-[26px] p-5 sm:p-6 space-y-3">
        <h2 class="text-base font-bold tracking-tight" style="color: var(--site-accent)">
          {{ hasGalleryCover ? '作品介绍' : '它能做什么' }}
        </h2>
        <p class="text-sm leading-relaxed" style="color: var(--site-ink-secondary)">
          {{ work.whatItDoes }}
        </p>
        <div v-if="work.techStack?.length" class="pt-1 flex flex-wrap items-center gap-1.5">
          <span class="text-xs mr-1" style="color: var(--site-ink-muted)">{{ hasGalleryCover ? '制作工具' : '核心技术栈' }}</span>
          <span
            v-for="tech in work.techStack"
            :key="tech"
            class="text-xs px-2.5 py-0.5 rounded-full font-medium"
            style="background: var(--site-surface-muted); color: var(--site-ink-secondary)"
          >
            {{ tech }}
          </span>
        </div>
      </section>

      <!-- 正文 2：实际效果怎样 -->
      <section class="space-y-4">
        <div class="flex items-center justify-between px-1">
          <h2 class="text-base font-bold tracking-tight" style="color: var(--site-accent)">
            {{ isModel ? '模型图集' : isDesign ? '设计图集' : '实际效果怎样' }}
          </h2>
          <span class="text-xs" style="color: var(--site-ink-muted)">
            共 {{ work.screenshots.length }} 张展示图 · 点击任意一张可放大阅读
          </span>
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

        <!-- 按站主设置的顺序展示的截图画册 -->
        <div v-if="groups.length > 1" class="flex flex-wrap items-center gap-2">
          <button v-for="item in ['', ...groups]" :key="item || 'all'" type="button"
            class="rounded-full border px-3 py-1 text-sm" :class="(item || '') === group ? 'bg-slate-800 text-white' : 'bg-white'"
            :aria-pressed="(item || '') === group" @click="group = item || ''">{{ item || '全部' }}</button>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
          <article
            v-for="{ shot, index: idx } in gallery"
            :key="shot.id"
            class="bento-card rounded-[24px] p-3 flex flex-col justify-between space-y-3"
          >
            <button
              type="button"
              class="group relative w-full rounded-[16px] overflow-hidden block text-left focus:outline-none focus:ring-2"
              :style="{ background: work.coverMatGradient, aspectRatio: shot.aspectRatio }"
              @click="openLightbox(idx, $event)"
            >
              <div class="bento-stage w-full h-full">
                <WorkScenePreview
                  :scene-key="shot.sceneKey"
                  :image-url="shot.imageUrl"
                  :alt="shot.title"
                  :archive-diff-mode="diffViewMode === 'before' ? 'before' : 'after'"
                  size="card"
                  :priority="idx === 0"
                  :preserve-ratio="true"
                />
              </div>
              <span
                class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/90 text-xs font-semibold shadow-sm"
                style="color: var(--site-ink)"
              >
                {{ idx + 1 }} / {{ work.screenshots.length }}
              </span>
              <span
                class="hover-reveal hidden sm:inline-block absolute bottom-2.5 right-2.5 px-3 py-1 rounded-full bg-slate-900/75 text-white text-xs font-medium"
              >
                放大阅读 🔍
              </span>
            </button>

            <div class="px-2 pb-1 space-y-1">
              <h3 class="text-sm font-bold">{{ shot.title }}</h3>
              <p class="text-xs leading-relaxed" style="color: var(--site-ink-secondary)">
                {{ shot.caption }}
              </p>
            </div>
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

      <!-- 可选扩展：实现思路与开发心得 -->
      <section
        v-if="work.implementationNotes || work.devReflections"
        class="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div v-if="work.implementationNotes" class="bento-panel rounded-[24px] p-5 space-y-2">
          <h3 class="text-sm font-bold">{{ isModel ? '建模过程' : isDesign ? '设计过程' : '实现思路' }}</h3>
          <p class="text-xs sm:text-sm leading-relaxed" style="color: var(--site-ink-secondary)">
            {{ work.implementationNotes }}
          </p>
        </div>
        <div v-if="work.devReflections" class="bento-panel rounded-[24px] p-5 space-y-2">
          <h3 class="text-sm font-bold">开发心得</h3>
          <p class="text-xs sm:text-sm leading-relaxed" style="color: var(--site-ink-secondary)">
            {{ work.devReflections }}
          </p>
        </div>
      </section>

      <ScreenshotLightbox
        :open="lightboxOpen"
        :work-title="work.title"
        :mat-gradient="work.coverMatGradient"
        :screenshots="work.screenshots"
        :current-index="lightboxIndex"
        :archive-diff-mode="diffViewMode === 'before' ? 'before' : 'after'"
        @close="closeLightbox"
        @update-index="lightboxIndex = $event"
      />
    </template>
  </div>
</template>
