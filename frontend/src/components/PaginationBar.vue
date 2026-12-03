<script setup lang="ts">
const props = defineProps<{
  currentPage: number;
  totalPages: number;
}>();

const emit = defineEmits<{
  changePage: [page: number];
}>();

function goTo(page: number) {
  if (page < 1 || page > props.totalPages || page === props.currentPage) return;
  emit('changePage', page);
}
</script>

<!-- 策划书规范：少于一页（totalPages <= 1）时隐藏分页 -->
<template>
  <nav
    v-if="totalPages > 1"
    class="pt-4 flex items-center justify-center gap-1.5"
    aria-label="作品分页导航"
  >
    <button
      type="button"
      :disabled="currentPage <= 1"
      class="px-3.5 py-2 rounded-full text-xs font-medium border transition-colors disabled:opacity-40"
      style="background: var(--site-surface); border-color: var(--site-border)"
      @click="goTo(currentPage - 1)"
    >
      上一页
    </button>

    <button
      v-for="page in totalPages"
      :key="page"
      type="button"
      class="w-9 h-9 rounded-full text-xs font-semibold border transition-colors"
      :style="
        page === currentPage
          ? 'background: var(--site-accent); border-color: var(--site-accent); color: var(--site-accent-ink);'
          : 'background: var(--site-surface); border-color: var(--site-border); color: var(--site-ink-secondary);'
      "
      @click="goTo(page)"
    >
      {{ page }}
    </button>

    <button
      type="button"
      :disabled="currentPage >= totalPages"
      class="px-3.5 py-2 rounded-full text-xs font-medium border transition-colors disabled:opacity-40"
      style="background: var(--site-surface); border-color: var(--site-border)"
      @click="goTo(currentPage + 1)"
    >
      下一页
    </button>
  </nav>
</template>
