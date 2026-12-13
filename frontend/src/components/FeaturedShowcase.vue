<script lang="ts">
// Preserve the selected slide on a round trip to a detail page.
let lastSlide = 0;
</script>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { WorkItem } from '@/types/portfolio';
import { CATEGORY_LABEL_MAP } from '@/data/portfolio';
import ProjectArt from './ProjectArt.vue';

const props = defineProps<{ featuredWorks: WorkItem[] }>();
const emit = defineEmits<{ openWork: [slug: string] }>();
const selected = ref(lastSlide);
const index = computed(() => props.featuredWorks[selected.value] ? selected.value : 0);
const work = computed(() => props.featuredWorks[index.value]);
const parts = computed(() => work.value?.title.split('｜') ?? []);
function step(delta: number) {
  const count = props.featuredWorks.length;
  selected.value = lastSlide = (index.value + count + delta) % count;
}
let start: Touch | undefined;
function swipe(event: TouchEvent) {
  const end = event.changedTouches[0];
  if (start && end) {
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(48, Math.abs(end.clientY - start.clientY))) step(dx < 0 ? 1 : -1);
  }
  start = undefined;
}
</script>

<template>
  <section v-if="work" class="feature" :data-project="work.slug" aria-label="精选作品"
    @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)"
    @touchstart.passive="start = $event.touches.length === 1 ? $event.touches[0] : undefined" @touchend.passive="swipe">
    <div :key="work.id" class="slide" aria-live="polite">
      <ProjectArt :work="work" hero />
      <div class="intro">
        <p class="label">
          <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 0Q11 9 20 10Q11 11 10 20Q9 11 0 10Q9 9 10 0"/></svg>
          精选作品 <i></i> {{ work.categories.map(cat => CATEGORY_LABEL_MAP[cat]).join(' · ') }}
        </p>
        <h2 :class="{ long: parts[0].length > 4 }">{{ parts[0] }}<small v-if="parts.length > 1">{{ parts.slice(1).join('｜') }}</small></h2>
        <p class="description">{{ work.summary }}</p>
        <button type="button" class="read" @click="emit('openWork', work.slug)">
          查看作品
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>
        </button>
      </div>
    </div>
    <nav v-if="featuredWorks.length > 1" aria-label="切换精选作品">
      <button type="button" aria-label="上一件精选作品" @click="step(-1)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <button type="button" aria-label="下一件精选作品" @click="step(1)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
      </button>
      <b>{{ String(index + 1).padStart(2, '0') }}</b>
      <div class="steps">
        <button v-for="(item, i) in featuredWorks" :key="item.id" type="button" :aria-label="item.title" :aria-pressed="i === index" @click="step(i - index)"></button>
      </div>
      <span>{{ String(featuredWorks.length).padStart(2, '0') }}</span>
    </nav>
  </section>
</template>

<style scoped>
.feature { position: relative; border-radius: 22px; overflow: hidden; color: #122f53; isolation: isolate; }
.feature[data-project=yanting] { color: #174239; }
.feature[data-project=yunxiu] { color: #643b1b; }
.slide { isolation: isolate; display: flex; align-items: center; min-height: clamp(380px, 33vw, 458px); padding: 42px 0 96px 6%; }
.intro { width: 41%; }
.slide > .art { z-index: -1; }
.label, h2, .description { position: relative; }
.label, .read, nav, nav > button, .steps, h2 { display: flex; align-items: center; }
.label { font-size: 13px; font-weight: 550; gap: 8px; letter-spacing: .08em; }
i { width: 24px; height: 1px; background: currentColor; opacity: .5; margin: 0 4px; }
h2 { margin: 24px 0 18px; font-weight: 700; line-height: 1.2; font-size: clamp(46px, 5vw, 72px); flex-wrap: wrap; gap: 16px; overflow-wrap: anywhere; }
h2.long { font-size: clamp(28px,3.2vw,48px); }
small { font-size: clamp(19px,2vw,29px); font-weight: 500; letter-spacing: .04em; padding-left: 16px; border-left: 1px solid #31466355; }
.description { text-wrap: balance; max-width: 22em; font-size: clamp(14px,1.15vw,16px); line-height: 1.85; opacity: .86; }
.read { margin-top: 28px; padding: 13px 22px; gap: 20px; background: #142c49; color: white; border-radius: 99px; font-size: 14px; font-weight: 600; }
.read::after { position: absolute; content: ''; inset: 0; }
.read:hover { background: #0c1b2d; }
.read:focus-visible::after { outline: 3px solid #458bd6; outline-offset: -4px; border-radius: 22px; }
nav { position: absolute; left: 6%; bottom: 8%; gap: 10px; font-size: 13px; font-variant-numeric: tabular-nums; }
nav > button { background: #ffffff57; border: 1px solid #1d38583b; border-radius: 50%; width: 38px; height: 38px; justify-content: center; }
nav > button:hover { background: white; }
nav b { margin-left: 10px; }
nav span { opacity: .7; }
.steps button { display: grid; align-items: center; height: 36px; width: 26px; }
.steps button::after { content: ''; height: 2px; background: currentColor; opacity: .23; }
.steps button[aria-pressed=true]::after, .steps button:hover::after { opacity: 1; }
@media(prefers-reduced-motion:no-preference) {
  .slide { animation: appear .35s ease-out; }
  .read svg { transition: transform .2s; }
  .read:hover svg { transform: translateX(4px); }
}
@keyframes appear { from { opacity: .55; } }
@media(max-width: 960px) {
  .slide { padding-left: 4%; }
  nav { left: 4%; }
  h2 { font-size: 39px; gap: 10px; }
  small { font-size: 18px; padding-left: 10px; }
}
@media(max-width: 700px) {
  .feature { border-radius: 18px; }
  .slide { isolation: isolate; display: block; padding: 26px 22px max(270px,52vw); min-height: 0; }
  .intro { width: auto; }
  h2 { margin: 16px 0 10px; font-size: 40px; }
  .label { font-size: 12px; padding-right: 76px; flex-wrap: wrap; }
  .description { max-width: 30em; line-height: 1.7; }
  .read { margin-top: 18px; padding: 11px 18px; font-size: 13px; gap: 12px; }
  nav { inset: 17px 16px auto auto; gap: 6px; }
  nav > button { width: 34px; height: 34px; }
  nav b, nav span, .steps { display: none; }
}
@media(max-width: 375px) {
  .label { font-size: 11px; gap: 5px; }
  i { width: 12px; }
  .slide { padding-inline: 16px; }
  h2 { font-size: 32px; }
}
</style>
