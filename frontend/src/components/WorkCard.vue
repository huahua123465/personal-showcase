<script setup lang="ts">
import type { WorkItem } from '@/types/portfolio';
import { CATEGORY_LABEL_MAP } from '@/data/portfolio';
import WorkScenePreview from './WorkScenePreview.vue';

defineProps<{ work: WorkItem }>();
const emit = defineEmits<{ openWork: [slug: string] }>();
</script>

<template>
  <article class="project">
    <div class="print" :class="{ poster: work.categories.includes('ui-design') }" :style="{ background: work.coverMatGradient }">
      <WorkScenePreview :scene-key="work.coverSceneKey" :image-url="work.coverImageUrl" :alt="work.title"
        :crop-position="work.coverCropPosition" :preserve-ratio="work.categories.includes('ui-design')" size="card" />
    </div>
    <div class="caption">
      <p class="category">{{ work.categories.map(cat => CATEGORY_LABEL_MAP[cat]).join(' · ') }}</p>
      <h3><button type="button" @click="emit('openWork', work.slug)">{{ work.title }} <span aria-hidden="true">↗</span></button></h3>
      <p class="description clamp-2">{{ work.summary }}</p>
    </div>
  </article>
</template>

<style scoped>
.project { min-width: 0; position: relative; }
.print { aspect-ratio: 4 / 3; overflow: hidden; border-radius: 7px; }
.print.poster { aspect-ratio: 3 / 4; }
.caption { padding: 14px 1px 0; }
.category { color: #596961; font-size: 12px; }
h3 { font-size: clamp(15px, 1.4vw, 19px); margin: 5px 0; font-weight: 650; }
button { width: 100%; text-align: left; display: flex; justify-content: space-between; align-items: baseline; gap: 6px; }
button::after { content: ''; position: absolute; inset: 0; border-radius: 7px; }
button:focus-visible::after { outline: 3px solid #34778c; outline-offset: 3px; }
button span { color: #5e716f; }
.description { color: #596461; font-size: 13px; line-height: 1.7; }
.project:hover h3 { color: #326c79; }
</style>
