<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import type { CategoryKey } from '@/types/portfolio';
import { CATEGORIES } from '@/data/mockPortfolio';

const props = defineProps<{
  activeCategory: CategoryKey;
  totalMatching: number;
  categoryCounts: Record<CategoryKey, number>;
}>();

const emit = defineEmits<{
  select: [category: CategoryKey];
}>();

const trackRef = ref<HTMLElement | null>(null);
const sliderLeft = ref(0);
const sliderWidth = ref(0);
const sliderReady = ref(false);

function updateSliderPosition(animate: boolean) {
  const track = trackRef.value;
  if (!track) return;
  const activeButton = track.querySelector<HTMLButtonElement>(`[data-cat="${props.activeCategory}"]`);
  if (!activeButton || activeButton.offsetWidth === 0) return;

  if (!animate) {
    sliderReady.value = false;
  }
  sliderLeft.value = activeButton.offsetLeft;
  sliderWidth.value = activeButton.offsetWidth;
  if (!animate) {
    requestAnimationFrame(() => {
      sliderReady.value = true;
    });
  }
}

watch(
  () => props.activeCategory,
  async () => {
    await nextTick();
    updateSliderPosition(true);
  },
);

function handleResize() {
  updateSliderPosition(false);
}

onMounted(async () => {
  await nextTick();
  updateSliderPosition(false);
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});
</script>

<template>
  <div
    class="sticky top-2 z-20 py-2.5 -mx-2 px-2 rounded-2xl backdrop-blur-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3"
    style="background: rgba(245, 244, 240, 0.86)"
  >
    <div class="flex items-center gap-2.5 px-1">
      <h2 class="text-base sm:text-lg font-bold tracking-tight">全部作品</h2>
      <span
        class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border"
        style="border-color: var(--site-border); color: var(--site-ink-secondary)"
      >
        {{ totalMatching }} 件
      </span>
    </div>

    <div class="overflow-x-auto no-scrollbar max-w-full">
      <div
        ref="trackRef"
        class="relative inline-flex items-center p-1 rounded-full bg-white/95 border shadow-sm"
        style="border-color: var(--site-border)"
      >
        <div
          v-show="sliderWidth > 0"
          class="absolute top-1 bottom-1 rounded-full z-0"
          :class="sliderReady ? 'transition-[left,width] duration-300 ease-out' : ''"
          :style="{
            left: `${sliderLeft}px`,
            width: `${sliderWidth}px`,
            background: 'linear-gradient(135deg, var(--site-accent-end) 0%, var(--site-accent) 100%)',
            boxShadow: '0 3px 12px -2px var(--site-accent-ring)',
          }"
        ></div>

        <button
          v-for="cat in CATEGORIES"
          :key="cat.key"
          type="button"
          :data-cat="cat.key"
          class="relative z-10 shrink-0 text-xs font-medium px-3.5 py-1.5 rounded-full transition-colors flex items-center gap-1"
          :style="
            activeCategory === cat.key
              ? 'color: var(--site-accent-ink);'
              : 'color: var(--site-ink-secondary);'
          "
          @click="emit('select', cat.key)"
        >
          <span>{{ cat.label }}</span>
          <span class="hidden sm:inline opacity-75 text-xs">{{ categoryCounts[cat.key] }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
