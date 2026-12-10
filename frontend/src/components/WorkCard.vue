<script setup lang="ts">
import type { WorkItem } from '@/types/portfolio';
import { CATEGORY_LABEL_MAP } from '@/data/portfolio';
import WorkScenePreview from './WorkScenePreview.vue';

defineProps<{
  work: WorkItem;
}>();

const emit = defineEmits<{
  openWork: [slug: string];
}>();
</script>

<template>
  <article
    class="bento-card rounded-[24px] p-3 cursor-pointer flex flex-col justify-between"
    @click="emit('openWork', work.slug)"
  >
    <div>
      <div
        :class="work.categories.includes('ui-design') ? 'aspect-[3/4]' : 'aspect-[16/10]'"
        class="relative w-full rounded-[16px] overflow-hidden"
        :style="{ background: work.coverMatGradient }"
      >
        <div class="bento-stage w-full h-full">
          <WorkScenePreview
            :scene-key="work.coverSceneKey"
            :image-url="work.coverImageUrl"
            :alt="work.title"
            :crop-position="work.coverCropPosition"
            :preserve-ratio="work.categories.includes('ui-design')"
            size="card"
          />
        </div>
        <span
          class="hover-reveal hidden sm:inline-block absolute bottom-2.5 right-2.5 px-3 py-1 rounded-full bg-white/95 text-xs font-semibold shadow-sm"
          style="color: var(--site-ink)"
        >
          查看详情 ↗
        </span>
      </div>

      <div class="px-2 pt-3.5 pb-1 space-y-1.5">
        <h3 class="text-base font-bold tracking-tight">
            <button type="button" class="text-left" @click.stop="emit('openWork', work.slug)">{{ work.title }}</button>
          </h3>
        <p class="text-xs leading-relaxed clamp-2" style="color: var(--site-ink-secondary)">
          {{ work.summary }}
        </p>
      </div>
    </div>

    <div class="px-2 pt-3 pb-1 flex items-center justify-between gap-2">
      <div class="flex flex-wrap gap-1.5">
        <span
          v-for="cat in work.categories"
          :key="cat"
          class="text-xs px-2.5 py-0.5 rounded-full font-medium"
          style="background: var(--site-surface-muted); color: var(--site-ink-secondary)"
        >
          {{ CATEGORY_LABEL_MAP[cat] }}
        </span>
      </div>
      <span class="text-xs shrink-0 font-semibold" style="color: var(--site-accent)">详情 →</span>
    </div>
  </article>
</template>
