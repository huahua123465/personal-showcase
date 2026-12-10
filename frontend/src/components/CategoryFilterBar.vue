<script setup lang="ts">
import { computed } from 'vue';
import type { CategoryKey } from '@/types/portfolio';
import { CATEGORIES } from '@/data/portfolio';

const props = defineProps<{ activeCategory: CategoryKey; categoryCounts: Record<CategoryKey, number> }>();
const emit = defineEmits<{ select: [category: CategoryKey] }>();
const visible = computed(() => CATEGORIES.filter(cat => cat.key === 'all' || cat.key === props.activeCategory || props.categoryCounts[cat.key] > 0));
</script>

<template>
  <div class="catalog-bar">
    <h2>作品目录</h2>
    <div class="filters" role="group" aria-label="按作品分类筛选">
      <button v-for="cat in visible" :key="cat.key" :aria-pressed="activeCategory === cat.key"
        type="button" @click="emit('select', cat.key)">
        {{ cat.label }} <span>{{ categoryCounts[cat.key] }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.catalog-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; border-bottom: 1px solid #c8cec7; padding-bottom: 14px; }
h2 { font: 600 clamp(24px, 3vw, 34px)/1.25 'Songti SC','Noto Serif CJK SC',serif; }
.filters { display: flex; flex-wrap: wrap; gap: 4px; }
button { color: #465752; padding: 8px 13px; border-radius: 5px; font-size: 13px; }
button span { font-size: 11px; margin-left: 4px; }
button:hover { background: #e3e7df; }
button[aria-pressed=true] { color: white; background: #263f47; }
@media (max-width: 560px) { .catalog-bar { align-items: flex-start; flex-direction: column; } }
</style>
