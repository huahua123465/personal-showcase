<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();
</script>

<template>
  <div class="max-w-[720px] mx-auto px-4 py-16">
    <div class="bento-panel rounded-[28px] p-10 text-center space-y-4">
      <div
        class="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-lg font-bold"
        style="background: var(--site-accent-soft); color: var(--site-accent)"
      >
        404
      </div>
      <h1 class="text-xl font-bold">页面不存在</h1>
      <p class="text-sm" style="color: var(--site-ink-secondary)">
        你访问的地址没有对应页面，可以返回首页浏览已发布作品。
      </p>
      <button
        type="button"
        class="btn-gradient-accent text-xs font-semibold px-5 py-2.5 rounded-full"
        @click="router.push({ name: 'home' })"
      >
        返回首页
      </button>
    </div>
  </div>
</template>
