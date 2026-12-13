<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { WorkScreenshot } from '@/types/portfolio';
import WorkScenePreview from './WorkScenePreview.vue';

const props = defineProps<{
  open: boolean;
  workTitle: string;
  matGradient: string;
  screenshots: WorkScreenshot[];
  currentIndex: number;
  archiveDiffMode?: 'before' | 'after';
}>();

const emit = defineEmits<{ close: []; updateIndex: [index: number] }>();
const dialog = ref<HTMLDialogElement>();
const shot = computed(() => props.screenshots[props.currentIndex] ?? props.screenshots[0]);
watch(() => props.open, open => open ? dialog.value?.showModal() : dialog.value?.close(), { flush: 'post' });

function step(by: number) {
  const count = props.screenshots.length;
  if (count > 1) emit('updateIndex', (props.currentIndex + count + by) % count);
}

let start: Touch | undefined;
function swipe(event: TouchEvent) {
  const end = event.changedTouches[0];
  if (start && end) {
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) step(dx < 0 ? 1 : -1);
  }
  start = undefined;
}
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" aria-label="作品大图浏览" @close="emit('close')" @click.self="dialog?.close()"
      @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)"
      @touchstart.passive="start = $event.touches.length === 1 ? $event.touches[0] : undefined"
      @touchend.passive="swipe">
      <template v-if="open && shot">
        <header>
          <span class="truncate">{{ workTitle }}</span>
          <a v-if="shot.imageUrl" :href="shot.imageUrl" target="_blank" rel="noopener noreferrer">原图 ↗</a>
          <button type="button" aria-label="关闭大图" @click="dialog?.close()">×</button>
        </header>
        <div class="stage" @click.self="dialog?.close()">
          <a v-if="shot.imageUrl" :href="shot.imageUrl" target="_blank" rel="noopener noreferrer" title="查看原图">
            <img :key="shot.id" :src="shot.imageUrl" :alt="shot.title" />
          </a>
          <div v-else class="fallback" :style="{ background: matGradient }">
            <WorkScenePreview :scene-key="shot.sceneKey" :alt="shot.title" :archive-diff-mode="archiveDiffMode" size="modal" />
          </div>
        </div>
        <footer aria-live="polite">
          <button v-if="screenshots.length > 1" type="button" aria-label="上一张" @click="step(-1)">←</button>
          <div>
            <b>{{ shot.title }}</b> <span>{{ currentIndex + 1 }} / {{ screenshots.length }}</span>
            <p v-if="shot.caption && shot.caption !== shot.title">{{ shot.caption }}</p>
          </div>
          <button v-if="screenshots.length > 1" type="button" aria-label="下一张" @click="step(1)">→</button>
        </footer>
      </template>
    </dialog>
  </Teleport>
</template>

<style scoped>
dialog { padding: 0; max-width: none; max-height: none; width: 100%; height: 100%; background: transparent; color: white; }
dialog[open] { display: grid; grid-template-rows: auto minmax(0,1fr) auto; }
dialog::backdrop { background: #0a111cf5; }
header, footer, .stage { display: flex; align-items: center; justify-content: center; gap: 22px; }
header, footer { padding: 15px clamp(16px,4vw,68px); font-size: 14px; }
header a { margin-left: auto; white-space: nowrap; }
button { flex: none; width: 42px; height: 42px; background: #ffffff20; border-radius: 50%; color: white; font-size: 22px; }
button:hover { background: #ffffff42; }
.stage { min-height: 0; }
.stage a { display: contents; }
img { max-height: 100%; max-width: 100%; cursor: zoom-in; }
.fallback { width: min(980px,100%); aspect-ratio: 16/10; max-height: 100%; }
footer { padding-bottom: max(24px, env(safe-area-inset-bottom)); }
footer div { text-align: center; width: min(420px,64%); }
footer span, p { color: #cad2e0; font-size: 12px; }
footer span { margin-left: 8px; white-space: nowrap; }
p { margin-top: 6px; max-height: 12vh; overflow: auto; }
</style>
