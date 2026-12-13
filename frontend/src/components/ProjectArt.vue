<script setup lang="ts">
import { computed } from 'vue';
import type { WorkItem } from '@/types/portfolio';
import WorkScenePreview from './WorkScenePreview.vue';

const props = defineProps<{ work: WorkItem; hero?: boolean }>();
// Art direction only for the original series. Resolve IDs against published images
// so edited collections and new projects still work without adding any mappings.
const series: Record<string, { hero: number[]; tile: number[] }> = {
  ranqing: { hero: [2, 1], tile: [5, 3, 7] },
  yanting: { hero: [1, 3], tile: [3, 1, 9] },
  yunxiu: { hero: [2, 4], tile: [3, 8, 5] },
  chahou: { hero: [2, 1], tile: [5, 2, 6] },
};
const shots = computed(() => {
  const { slug, screenshots } = props.work;
  const screens = screenshots.filter(s => s.group === 'App 单屏' && s.imageUrl);
  const mode = props.hero ? 'hero' : 'tile';
  const ids = series[slug]?.[mode]?.map(n => slug + '-screen-' + String(n).padStart(2, '0')) ?? [];
  const selected = ids.flatMap(id => screens.filter(s => s.id === id));
  const count = props.hero ? 2 : 3;
  return selected.length === count ? selected : screens.slice(0, count);
});
</script>

<template>
  <div class="art" :class="{ banner: hero, fallback: shots.length < 2 }" :data-project="work.slug">
    <div v-if="shots.length >= 2" class="screens">
      <img v-for="shot in shots" :key="shot.id" :src="shot.imageUrl + '?preview=1'"
        :alt="shot.title" :loading="hero ? 'eager' : 'lazy'" :style="{ aspectRatio: shot.aspectRatio }" />
    </div>
    <div v-else class="cover" :style="{ background: work.coverMatGradient }">
      <WorkScenePreview :scene-key="work.coverSceneKey" :image-url="work.coverImageUrl" :alt="work.title"
        :crop-position="work.coverCropPosition" :preserve-ratio="work.categories.includes('ui-design')" :priority="hero" />
    </div>
  </div>
</template>

<style scoped>
.art {
  --paper: #edf2f7;
  --shade: #afc2d3;
  position: absolute; inset: 0; overflow: hidden;
  background: linear-gradient(125deg, var(--paper), var(--shade));
}
[data-project=ranqing] { --paper: #e3eef8; --shade: #90aecb; --scene: url('./indigo.webp'); }
[data-project=yanting] { --paper: #e9efe8; --shade: #9cbaad; --scene: url('./canal.webp'); }
[data-project=yunxiu] { --paper: #fff1d7; --shade: #d3b994; --scene: url('./peaks.webp'); }
[data-project=chahou] { --paper: #f3ebda; --shade: #bc977b; }
.cover { position: absolute; inset: 0; }
.screens { position: absolute; inset: 0; display: flex; justify-content: center; align-items: center; gap: 4%; transform: rotate(-9deg); }
.screens > img { flex: none; width: 32%; border-radius: 9% / 4.5%; box-shadow: 0 3px 6px #0b182923, 0 12px 28px #0c172833; }
.screens > img:nth-child(1) { transform: translateY(18%); }
.screens > img:nth-child(3) { transform: translateY(-18%); }
[data-project=yanting] .screens, [data-project=chahou] .screens { transform: none; }
[data-project=yanting] .screens > img:not(:nth-child(2)), [data-project=chahou] .screens > img:not(:nth-child(2)) { transform: translateY(18%); }
[data-project=yunxiu] .screens { transform: rotate(9deg); }
[data-project=yunxiu] .screens > img:nth-child(3) { transform: translateY(12%); }
.banner {
  background: var(--paper) var(--scene, none) right center / cover no-repeat;
}
.banner::before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(93deg, var(--paper) 1%, color-mix(in srgb, var(--paper) 90%, transparent) 25%, transparent 59%);
}
.art.banner .screens {
  inset: 0 12% 0 44%; gap: 5%; transform: none; container-type: inline-size;
}
.art.banner .screens > img:nth-child(n) {
  width: auto; height: auto; max-height: 81%; max-width: 44%; border-radius: 13% / 6.5%;
  border: clamp(3px, .96cqw, 6px) solid #11151b;
  outline: 1px solid #d4d9da; background: #11151b;
  box-shadow: 1px 1px 0 2px #697584, 2px 4px 0 2px #192435, 5px 10px 12px #0a152538, 8px 23px 32px #06132866;
  transform: translateY(5%) rotate(9deg);
}
.art.banner .screens > img:first-child { z-index: 1; transform: translateY(-4%) rotate(-7deg); }
.banner .cover { left: 45%; }
.banner.fallback::before { z-index: 1; background: linear-gradient(90deg, var(--paper) 42%, transparent 60%); }
@media(max-width: 700px) {
  .banner { background-size: auto 62%; background-position: 77% bottom; }
  .banner::before { background: linear-gradient(var(--paper) 39%,transparent 68%); }
  .banner .screens { inset: auto 0 0; height: 54%; gap: 4%; }
  .banner .cover { inset: 48% 0 0; }
  .banner.fallback::before { background: linear-gradient(var(--paper) 48%, transparent 60%); }
}
</style>
