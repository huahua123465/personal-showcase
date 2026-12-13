<script setup lang="ts">
import type { WorkItem } from '@/types/portfolio';
import { CATEGORY_LABEL_MAP } from '@/data/portfolio';
import ProjectArt from './ProjectArt.vue';

defineProps<{ work: WorkItem; list?: boolean }>();
const emit = defineEmits<{ openWork: [slug: string] }>();
</script>

<template>
  <article :class="{ list }">
    <div class="image"><ProjectArt :work="work" /></div>
    <div class="caption">
      <h3>
        <a :href="'/works/' + work.slug" @click.exact.prevent="emit('openWork', work.slug)">{{ work.title }}</a>
      </h3>
      <p>{{ work.categories.map(cat => CATEGORY_LABEL_MAP[cat]).join(' · ') }}<span v-if="work.techStack?.length"> · {{ work.techStack.join(' / ') }}</span></p>
      <p v-if="list" class="summary">{{ work.summary }}</p>
      <svg width="21" height="21" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>
    </div>
  </article>
</template>

<style scoped>
article { position: relative; min-width: 0; }
.image { position: relative; overflow: hidden; border-radius: 15px; aspect-ratio: 1.4; }
.caption { display: grid; gap: 6px 10px; grid-template-columns: 1fr auto; margin-top: 16px; }
h3 { font-size: clamp(16px,1.4vw,20px); font-weight: 650; overflow-wrap: anywhere; }
a::after { content: ''; position: absolute; inset: 0; border-radius: 15px; }
a:focus-visible::after { outline: 3px solid #458bd6; outline-offset: 4px; }
svg { grid-column: 2; grid-row: 1; margin-top: 3px; }
p { grid-column: 1; color: #657184; font-size: 13px; }
.list { display: grid; grid-template-columns: clamp(120px,16vw,210px) 1fr; align-items: center; gap: 4%; border-top: 1px solid #e4e7eb; padding-block: 20px; }
.list .caption { margin: 0; }
.summary { font-size: 14px; color: #46546b; margin-top: 6px; }
@media(hover:hover) and (prefers-reduced-motion:no-preference) {
  .image > *, svg { transition: transform .4s ease; }
  article:hover .image > * { transform: scale(1.04); }
  article:hover svg { transform: translate(2px,-2px); }
}
@media(max-width: 700px) {
  .list { grid-template-columns: 26% 1fr; gap: 14px; padding-block: 14px; }
  .list .image { aspect-ratio: 1; border-radius: 10px; }
  .list h3 { font-size: 15px; }
  .list .summary, .list svg { display: none; }
  .caption { margin-top: 11px; gap: 4px; }
}
</style>
