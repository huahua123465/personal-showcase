<script setup lang="ts">
import { computed } from 'vue';
import type { CategoryKey } from '@/types/portfolio';
import { CATEGORIES } from '@/data/portfolio';

const props = defineProps<{ activeCategory: CategoryKey; categoryCounts: Record<CategoryKey, number> }>();
const list = defineModel<boolean>("list", { default: false });
const emit = defineEmits<{ select: [category: CategoryKey] }>();
const visible = computed(() => CATEGORIES.filter(cat => cat.key === 'all' || cat.key === props.activeCategory || props.categoryCounts[cat.key] > 0));
</script>

<template>
  <div class="catalog-bar">
    <h2>作品目录<sup>{{ categoryCounts[activeCategory] }}</sup></h2>
    <div class="filters" role="group" aria-label="按作品分类筛选">
      <button v-for="cat in visible" :key="cat.key" :aria-pressed="activeCategory === cat.key"
        type="button" @click="emit('select', cat.key)">{{ cat.label }}</button>
    </div>
    <div class="layout" role="group" aria-label="浏览方式">
      <button type="button" :aria-pressed="!list" aria-label="网格视图" @click="list = false">
        <svg width="19" height="19" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <rect v-for="i in 4" :key="i" :x="1+(i-1)%2*10" :y="i>2?11:1" width="7.5" height="7.5" rx="1.5"/>
        </svg>
      </button>
      <button type="button" :aria-pressed="list" aria-label="列表视图" @click="list = true">
        <svg width="21" height="21" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 4h16M2 10h16M2 16h16"/></svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.catalog-bar, .layout, .filters { display: flex; align-items: center; }
.catalog-bar { gap: 16px; margin-bottom: 22px; }
h2 { font-size: clamp(22px,2vw,29px); font-weight: 700; margin-right: auto; flex: none; }
sup { font: 500 14px/1 sans-serif; margin-left: 8px; color: #697587; top: -.75em; }
.filters { gap: 4px; flex-wrap: wrap; }
button { font-size: 14px; font-weight: 500; color: #5d697b; padding: 9px 18px; border-radius: 30px; }
button:hover { background: #f2f4f7; }
.filters button[aria-pressed=true] { color: white; background: #192333; }
.layout::before { content: ''; height: 22px; width: 1px; background: #dce0e5; margin-right: 15px; }
.layout button { padding: 10px; color: #8893a1; border-radius: 9px; }
.layout button[aria-pressed=true] { color: #192333; background: #eef1f5; }
@media(max-width: 700px) {
  .catalog-bar { flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
  .filters { order: 3; width: 100%; }
  .filters button { padding: 8px 15px; font-size: 13px; }
  .layout::before { display: none; }
}
</style>
