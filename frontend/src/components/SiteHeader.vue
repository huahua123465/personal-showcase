<script setup lang="ts">
import type { SiteProfile } from '@/types/portfolio';

defineProps<{ profile: SiteProfile }>();
const emit = defineEmits<{ openContact: []; browse: [] }>();
</script>

<template>
  <header class="masthead">
    <h1><span class="signature" aria-hidden="true">{{ profile.monogram }}</span>{{ profile.siteName }}</h1>
    <nav aria-label="主导航">
      <button type="button" @click="emit('browse')">作品目录</button>
      <button class="contact" type="button" @click="emit('openContact')">联系 <span aria-hidden="true">↗</span></button>
    </nav>
  </header>
</template>

<style scoped>
.masthead, h1, nav { display: flex; align-items: center; }
.masthead { justify-content: space-between; gap: 16px; padding: 21px 0; border-bottom: 1px solid #cfcfc6; }
h1 { gap: 11px; font-size: clamp(15px, 2vw, 21px); font-weight: 650; letter-spacing: -.04em; }
.signature { display: grid; place-items: center; width: 35px; height: 35px; border-radius: 7px 2px; background: #203743; color: #faf8f1; font: 600 22px/1 'Songti SC',serif; }
nav { gap: clamp(12px, 3vw, 32px); font-size: 13px; }
nav button { min-height: 40px; }
nav button:hover { text-decoration: underline; text-underline-offset: 4px; }
.contact { border: 1px solid #b8beb9; border-radius: 20px; padding: 0 16px; }
@media (max-width: 480px) { .masthead { padding: 13px 0; } nav { gap: 10px; } .contact { padding: 0 10px; } }
</style>
