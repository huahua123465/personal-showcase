<script setup lang="ts">
import { computed, ref } from 'vue';
import type { WorkItem } from '@/types/portfolio';
import { CATEGORY_LABEL_MAP } from '@/data/portfolio';
import WorkScenePreview from './WorkScenePreview.vue';

const props = defineProps<{
  featuredWorks: WorkItem[];
}>();

const emit = defineEmits<{
  openWork: [slug: string];
}>();

const leadShotIndex = ref(0);

const leadWork = computed(() => props.featuredWorks[0]);
const secondaryWorks = computed(() => props.featuredWorks.slice(1));
const leadShots = computed(() => {
  const shots = leadWork.value?.screenshots ?? [];
  const cover = shots.find(s => s.imageUrl === leadWork.value?.coverImageUrl);
  return (cover ? [cover, ...shots.filter(s => s !== cover)] : shots).slice(0, 3);
});
const activeLeadShot = computed(() => leadShots.value[leadShotIndex.value] ?? leadShots.value[0]);
</script>

<template>
  <section v-if="featuredWorks.length > 0 && leadWork" class="space-y-3.5">
    <div class="flex items-center justify-between px-1">
      <h2 class="text-xs font-bold uppercase tracking-wider" style="color: var(--site-ink-muted)">
        精选作品
      </h2>
      <span class="hidden sm:inline text-xs" style="color: var(--site-ink-muted)">
        选择作品查看详情
      </span>
    </div>

    <!-- 只有 1 件精选时：全宽主视觉卡片 -->
    <article
      v-if="secondaryWorks.length === 0"
      class="bento-card rounded-[26px] sm:rounded-[28px] p-3 sm:p-3.5 cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch"
      @click="emit('openWork', leadWork.slug)"
    >
      <div
        class="lg:col-span-7 relative aspect-[16/10] rounded-[18px] sm:rounded-[20px] overflow-hidden"
        :style="{ background: leadWork.coverMatGradient }"
      >
        <div class="bento-stage w-full h-full">
          <WorkScenePreview
            :scene-key="activeLeadShot?.sceneKey ?? leadWork.coverSceneKey"
            :image-url="activeLeadShot?.imageUrl ?? leadWork.coverImageUrl"
            :alt="leadWork.title"
            :crop-position="leadWork.coverCropPosition"
            :preserve-ratio="leadWork.categories.includes('ui-design')"
            size="card"
            :priority="true"
          />
        </div>
        <span
          class="absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/90 shadow-sm z-10"
          style="color: var(--site-accent)"
        >
          精选主推
        </span>
        <div
          v-if="leadShots.length > 1"
          class="hidden sm:flex absolute bottom-3 left-3 z-10 items-center gap-1 px-2 py-1 rounded-full bg-white/85 backdrop-blur-md shadow-sm"
          @click.stop
        >
          <button
            v-for="(shot, idx) in leadShots"
            :key="shot.id"
            type="button"
            class="px-2 py-0.5 rounded-full text-xs font-medium transition-colors"
            :style="
              idx === leadShotIndex
                ? 'background: var(--site-accent); color: var(--site-accent-ink);'
                : 'color: var(--site-ink-secondary);'
            "
            @click="leadShotIndex = idx"
          >
            图{{ idx + 1 }}
          </button>
        </div>
        <span
          class="hover-reveal hidden sm:inline-block absolute bottom-3 right-3 px-3 py-1 rounded-full bg-white/95 text-xs font-semibold shadow-md z-10"
          style="color: var(--site-ink)"
        >
          查看作品 ↗
        </span>
      </div>

      <div class="lg:col-span-5 px-2 pb-1 lg:py-4 lg:pr-4 flex flex-col justify-between gap-4">
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-1.5">
            <span
              v-for="cat in leadWork.categories"
              :key="cat"
              class="text-xs px-2.5 py-0.5 rounded-full font-medium"
              style="background: var(--site-surface-muted); color: var(--site-ink-secondary)"
            >
              {{ CATEGORY_LABEL_MAP[cat] }}
            </span>
          </div>
          <h3 class="text-lg sm:text-2xl font-bold tracking-tight" style="letter-spacing: -0.02em">
            {{ leadWork.title }}
          </h3>
          <p class="text-xs sm:text-sm leading-relaxed" style="color: var(--site-ink-secondary)">
            {{ leadWork.summary }}
          </p>
        </div>
        <div class="flex items-center justify-between gap-3">
          <button type="button" class="btn-gradient-accent text-xs font-semibold px-5 py-2.5 rounded-full">
            查看作品 →
          </button>
          <span class="text-xs font-medium" style="color: var(--site-ink-muted)">
            {{ leadWork.screenshots.length }} 张运行截图
          </span>
        </div>
      </div>
    </article>

    <!-- 2～3 件精选时：桌面端左大右堆叠 Bento，手机端垂直排列 -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
      <!-- 左侧大卡（第 1 件给最大展示面积） -->
      <article
        class="lg:col-span-7 bento-card rounded-[26px] sm:rounded-[28px] p-3 sm:p-3.5 cursor-pointer flex flex-col justify-between"
        @click="emit('openWork', leadWork.slug)"
      >
        <div
          class="relative aspect-[16/10] w-full rounded-[18px] sm:rounded-[20px] overflow-hidden"
          :style="{ background: leadWork.coverMatGradient }"
        >
          <div class="bento-stage w-full h-full">
            <WorkScenePreview
              :scene-key="activeLeadShot?.sceneKey ?? leadWork.coverSceneKey"
              :image-url="activeLeadShot?.imageUrl ?? leadWork.coverImageUrl"
              :alt="leadWork.title"
              :crop-position="leadWork.coverCropPosition"
              :preserve-ratio="leadWork.categories.includes('ui-design')"
              size="card"
              :priority="true"
            />
          </div>
          <span
            class="absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full bg-white/90 shadow-sm z-10"
            style="color: var(--site-accent)"
          >
            精选 #1
          </span>
          <div
            v-if="leadShots.length > 1"
            class="hidden sm:flex absolute bottom-3 left-3 z-10 items-center gap-1 px-2 py-1 rounded-full bg-white/85 backdrop-blur-md shadow-sm"
            @click.stop
          >
            <button
              v-for="(shot, idx) in leadShots"
              :key="shot.id"
              type="button"
              class="px-2 py-0.5 rounded-full text-xs font-medium transition-colors"
              :style="
                idx === leadShotIndex
                  ? 'background: var(--site-accent); color: var(--site-accent-ink);'
                  : 'color: var(--site-ink-secondary);'
              "
              @click="leadShotIndex = idx"
            >
              图{{ idx + 1 }}
            </button>
          </div>
          <span
            class="hover-reveal hidden sm:inline-block absolute bottom-3 right-3 px-3 py-1 rounded-full bg-white/95 text-xs font-semibold shadow-md z-10"
            style="color: var(--site-ink)"
          >
            查看作品 ↗
          </span>
        </div>

        <div class="px-2 pt-3.5 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div class="space-y-1.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-base sm:text-xl font-bold tracking-tight" style="letter-spacing: -0.02em">
                {{ leadWork.title }}
              </h3>
              <span
                v-for="cat in leadWork.categories"
                :key="cat"
                class="text-xs px-2.5 py-0.5 rounded-full font-medium"
                style="background: var(--site-surface-muted); color: var(--site-ink-secondary)"
              >
                {{ CATEGORY_LABEL_MAP[cat] }}
              </span>
            </div>
            <p class="text-xs leading-relaxed clamp-2" style="color: var(--site-ink-secondary)">
              {{ leadWork.summary }}
            </p>
          </div>
          <button
            type="button"
            class="btn-gradient-accent self-start sm:self-auto shrink-0 text-xs font-semibold px-4 sm:px-5 py-2 sm:py-2.5 rounded-full"
          >
            查看作品 →
          </button>
        </div>
      </article>

      <!-- 右侧辅助精显卡 -->
      <div class="lg:col-span-5 flex flex-col gap-3.5 lg:gap-5">
        <article
          v-for="(work, idx) in secondaryWorks"
          :key="work.id"
          class="bento-card rounded-[22px] sm:rounded-[24px] p-2.5 sm:p-3 cursor-pointer flex-1 flex items-center gap-3.5 sm:gap-4"
          @click="emit('openWork', work.slug)"
        >
          <div
            class="w-32 sm:w-44 aspect-[16/10] rounded-[14px] sm:rounded-[16px] overflow-hidden shrink-0"
            :style="{ background: work.coverMatGradient }"
          >
            <div class="bento-stage w-full h-full">
              <WorkScenePreview
                :scene-key="work.coverSceneKey"
                :image-url="work.coverImageUrl"
                :alt="work.title"
                :crop-position="work.coverCropPosition"
                :preserve-ratio="work.categories.includes('ui-design')"
                size="thumb"
              />
            </div>
          </div>
          <div class="min-w-0 flex-1 space-y-1.5 pr-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-xs font-bold" style="color: var(--site-accent)">精选 #{{ idx + 2 }}</span>
              <span
                v-for="cat in work.categories"
                :key="cat"
                class="text-xs px-2 py-0.5 rounded-full font-medium"
                style="background: var(--site-surface-muted); color: var(--site-ink-secondary)"
              >
                {{ CATEGORY_LABEL_MAP[cat] }}
              </span>
            </div>
            <h4 class="text-sm sm:text-base font-bold tracking-tight truncate">{{ work.title }}</h4>
            <p class="text-xs clamp-2 leading-relaxed" style="color: var(--site-ink-secondary)">
              {{ work.summary }}
            </p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
