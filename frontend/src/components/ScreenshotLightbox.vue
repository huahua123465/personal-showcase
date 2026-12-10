<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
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

const emit = defineEmits<{
  close: [];
  updateIndex: [index: number];
}>();

const touchStartX = ref<number | null>(null);

const currentShot = computed(() => props.screenshots[props.currentIndex] ?? props.screenshots[0]);

function prev() {
  if (props.screenshots.length <= 1) return;
  const nextIdx = (props.currentIndex - 1 + props.screenshots.length) % props.screenshots.length;
  emit('updateIndex', nextIdx);
}

function next() {
  if (props.screenshots.length <= 1) return;
  const nextIdx = (props.currentIndex + 1) % props.screenshots.length;
  emit('updateIndex', nextIdx);
}

function handleKeydown(event: KeyboardEvent) {
  if (!props.open) return;
  if (event.key === 'Escape') {
    emit('close');
  } else if (event.key === 'ArrowLeft') {
    prev();
  } else if (event.key === 'ArrowRight') {
    next();
  }
}

function onTouchStart(event: TouchEvent) {
  touchStartX.value = event.changedTouches[0]?.clientX ?? null;
}

function onTouchEnd(event: TouchEvent) {
  if (touchStartX.value === null) return;
  const endX = event.changedTouches[0]?.clientX ?? touchStartX.value;
  const delta = endX - touchStartX.value;
  touchStartX.value = null;
  if (Math.abs(delta) < 40) return;
  if (delta < 0) {
    next();
  } else {
    prev();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open && currentShot"
      class="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-lg flex flex-col justify-between p-4 sm:p-6 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="作品截图大图浏览"
      @click.self="emit('close')"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <div class="flex items-center justify-between gap-4 max-w-5xl w-full mx-auto">
        <div class="space-y-0.5 min-w-0">
          <div class="text-sm font-semibold truncate">{{ workTitle }} — {{ currentShot.title }}</div>
          <div class="text-xs text-slate-300 truncate">{{ currentShot.caption }}</div>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <span class="text-xs font-mono text-slate-300">
            {{ currentIndex + 1 }} / {{ screenshots.length }}
          </span>
          <button
            type="button"
            class="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium transition-colors"
            @click="emit('close')"
          >
            关闭 (Esc)
          </button>
        </div>
      </div>

      <div class="flex-1 flex items-center justify-center gap-3 sm:gap-6 my-4 min-h-0 max-w-5xl w-full mx-auto">
        <button
          v-if="screenshots.length > 1"
          type="button"
          class="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-xl transition-colors shrink-0"
          aria-label="上一张"
          @click="prev"
        >
          ‹
        </button>

        <a v-if="currentShot.imageUrl" :href="currentShot.imageUrl" target="_blank" rel="noopener"
          class="flex h-full min-w-0 flex-1 items-center justify-center" title="新窗口查看原图">
          <img :src="currentShot.imageUrl" :alt="currentShot.title" class="max-h-full max-w-full object-contain" />
        </a>
        <div v-else
          class="w-full max-w-3xl max-h-full aspect-[16/10] rounded-[22px] overflow-hidden shadow-2xl border border-white/15"
          :style="{ background: matGradient }"
        >
          <WorkScenePreview
            :scene-key="currentShot.sceneKey"
            :image-url="currentShot.imageUrl"
            :alt="currentShot.title"
            :archive-diff-mode="archiveDiffMode"
            size="modal"
            :priority="true"
            :preserve-ratio="true"
          />
        </div>

        <button
          v-if="screenshots.length > 1"
          type="button"
          class="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-xl transition-colors shrink-0"
          aria-label="下一张"
          @click="next"
        >
          ›
        </button>
      </div>

      <div class="text-center text-xs text-slate-400">
        支持触屏左右滑动、键盘 ← / → 切换，按 Esc 关闭
      </div>
    </div>
  </Teleport>
</template>
