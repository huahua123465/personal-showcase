<script setup lang="ts">
import { computed, ref } from 'vue';
import type { WorkItem } from '@/types/portfolio';
import { CATEGORY_LABEL_MAP } from '@/data/portfolio';
import WorkScenePreview from './WorkScenePreview.vue';

const props = defineProps<{ featuredWorks: WorkItem[] }>();
const emit = defineEmits<{ openWork: [slug: string] }>();
const selectedSlug = ref('');
const work = computed(() => props.featuredWorks.find(item => item.slug === selectedSlug.value) ?? props.featuredWorks[0]);
const titleParts = computed(() => work.value?.title.split('｜') ?? []);
const screens = computed(() => work.value?.screenshots.filter(shot => shot.group === 'App 单屏' && shot.imageUrl).slice(0, 3) ?? []);
</script>

<template>
  <section v-if="work" class="showcase" aria-label="精选作品">
    <div class="spread">
      <div class="story">
        <p class="kicker"><span></span>精选作品 <i>/</i> {{ work.categories.map(cat => CATEGORY_LABEL_MAP[cat]).join(' · ') }}</p>
        <h2>{{ titleParts[0] }}<small v-if="titleParts.length > 1">{{ titleParts.slice(1).join('｜') }}</small></h2>
        <p class="summary">{{ work.summary }}</p>
        <button class="read" type="button" @click="emit('openWork', work.slug)">查看作品 <span aria-hidden="true">↗</span></button>
      </div>
      <div class="visual" :class="{ 'single-cover': screens.length < 2 }">
        <template v-if="screens.length >= 2">
          <img v-for="shot in screens" :key="shot.id" :src="shot.imageUrl + '?preview=1'" :alt="shot.title" class="screen" />
        </template>
        <WorkScenePreview v-else :scene-key="work.coverSceneKey" :image-url="work.coverImageUrl" :alt="work.title"
          :crop-position="work.coverCropPosition" :preserve-ratio="work.categories.includes('ui-design')" :priority="true" size="card" />
      </div>
    </div>
    <nav v-if="featuredWorks.length > 1" class="selection" aria-label="切换精选作品">
      <button v-for="item in featuredWorks" :key="item.id" type="button"
        :aria-pressed="work.id === item.id" @click="selectedSlug = item.slug">
        <span class="marker" aria-hidden="true"></span>{{ item.title.split('｜')[0] }}
      </button>
    </nav>
  </section>
</template>

<style scoped>
.showcase { margin: clamp(18px, 3vw, 38px) 0 clamp(36px, 5vw, 66px); border-radius: 14px; overflow: hidden; background: #203947; color: #fffdf5; }
.spread { display: grid; grid-template-columns: minmax(0, .84fr) minmax(0, 1.16fr); }
.story { padding: clamp(32px, 4.8vw, 70px); align-self: center; }
.kicker { display: flex; gap: 10px; align-items: center; font-size: 12px; color: #dfded1; letter-spacing: .07em; }
.kicker span { width: 24px; height: 1px; background: #ddc5a1; }
.kicker i { color: #9aa8ab; }
h2 { margin: 23px 0 14px; font: 600 clamp(40px, 5.4vw, 80px)/1.12 'Songti SC','Noto Serif CJK SC',serif; overflow-wrap: anywhere; }
h2 small { display: block; font-size: .43em; margin-top: 12px; letter-spacing: .07em; }
.summary { max-width: 33em; color: #e0e8e8; font-size: 14px; line-height: 1.85; }
.read { margin-top: 25px; display: inline-flex; align-items: center; gap: 25px; background: #f7f3e7; color: #213b47; padding: 11px 18px; border-radius: 5px; font-size: 14px; font-weight: 650; }
.read:hover { background: white; }
.visual { position: relative; isolation: isolate; overflow: hidden; min-width: 0; min-height: 355px; display: flex; align-items: center; justify-content: center; gap: 2.2%; background: radial-gradient(ellipse at 52% 52%,#65848c,#3b5966 60%,#2a4654); }
.visual::before { content: ''; position: absolute; z-index: -1; inset: -50%; background: repeating-radial-gradient(ellipse at 44% 74%, transparent 0 43px, #c5d4d019 44px 45px, transparent 46px 76px); transform: rotate(-17deg); }
.screen { display: block; width: 25%; max-height: 344px; object-fit: contain; border-radius: 7px; box-shadow: 0 12px 25px #10242f70; transform: translateY(14%) rotate(-5deg); }
.screen:nth-child(2) { transform: translateY(-5%) rotate(-5deg); }
.screen:nth-child(3) { transform: translateY(7%) rotate(-5deg); }
.single-cover > :deep(*) { position: absolute; inset: 0; }
.selection { display: flex; border-top: 1px solid #ffffff30; background: #1b313c; }
.selection button { flex: 1; display: flex; align-items: center; justify-content: center; gap: 9px; padding: 14px 8px; font-size: 13px; color: #cbd6d7; }
.selection button + button { border-left: 1px solid #ffffff24; }
.selection button[aria-pressed=true], .selection button:hover { background: #304b57; color: white; }
.marker { border: 1px solid currentColor; width: 7px; height: 7px; border-radius: 50%; flex: none; }
[aria-pressed=true] .marker { background: #e5c795; border-color: #e5c795; }
@media (max-width: 700px) {
  .spread { grid-template-columns: 1fr; }
  .story { padding: 26px; }
  h2 { margin: 13px 0 9px; font-size: 40px; }
  h2 small { display: inline; margin-left: 10px; }
  .read { margin-top: 15px; }
  .visual { min-height: 0; height: clamp(210px, 51vw, 310px); }
  .screen { width: auto; max-width: 26%; height: 84%; }
  .selection button { padding: 13px 4px; }
}
</style>
