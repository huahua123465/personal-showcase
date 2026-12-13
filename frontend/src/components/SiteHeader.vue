<script setup lang="ts">
import type { SiteProfile } from '@/types/portfolio';

defineProps<{ profile: SiteProfile; detail?: boolean }>();
const emit = defineEmits<{ openContact: []; browse: [] }>();
</script>

<template>
  <header class="masthead">
    <a href="/" class="wordmark" :aria-label="profile.siteName + '首页'">
      <svg viewBox="0 0 40 40" width="36" height="36" fill="currentColor" aria-hidden="true">
        <path v-for="n in 8" :key="n" :transform="'rotate(' + n*45 + ' 20 20)'"
          d="M20 17C12 10 15 3 20 0c5 3 8 10 0 17Z"/>
        <circle cx="20" cy="20" r="2.5"/>
      </svg>
      林野 <span>Portfolio</span>
    </a>
    <nav aria-label="主导航">
      <button type="button" class="works" @click="emit('browse')">{{ detail ? '返回作品集' : '作品集' }}</button>
      <button type="button" @click="emit('openContact')">关于我</button>
      <a v-if="profile.contactLinks[0]?.url" :href="profile.contactLinks[0].url" aria-label="GitHub 主页" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" aria-hidden="true">
          <path d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.2.8-.6v-2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.3-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0c2.2-1.5 3.2-1.2 3.2-1.2.7 1.6.3 2.8.2 3.1.8.8 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3c0 .4.2.7.8.6A11.7 11.7 0 0 0 12 .6Z"/>
        </svg>
        <span>GitHub</span>
      </a>
    </nav>
  </header>
</template>

<style>
.site-canvas:has(.portfolio-page) {
  background: #fff;
  color: #171d27;
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif;
  --site-accent: #204879;
  --site-accent-soft: #edf3f9;
}
.portfolio-page { width: min(90%, 1240px); margin-inline: auto; padding-bottom: 32px; }
.portfolio-page :focus-visible { outline: 3px solid #458bd6; outline-offset: 3px; }
body:has(dialog[open]) { overflow: hidden; }
@media(max-width: 700px) { .portfolio-page { width: calc(100% - 36px); } }
</style>

<style scoped>
.masthead, .wordmark, nav, nav a { display: flex; align-items: center; }
.masthead { justify-content: space-between; height: clamp(78px,7vw,98px); }
.wordmark { font-size: 23px; font-weight: 750; gap: 10px; letter-spacing: -.04em; }
.wordmark svg { color: #214779; }
.wordmark span { font-size: 19px; letter-spacing: -.035em; font-weight: 500; }
nav { gap: clamp(20px,3vw,38px); font-size: 14px; font-weight: 500; }
nav button { min-height: 40px; }
nav button:hover { color: #315e98; }
.works { position: relative; font-weight: 650; }
.works::after { content: ''; position: absolute; inset: auto 2px 1px; height: 2px; background: currentColor; }
nav a { gap: 8px; padding: 9px 17px; background: #161f2d; color: white; border-radius: 99px; }
nav a:hover { background: #274b76; }
@media(max-width: 610px) {
  .masthead { height: 70px; }
  .wordmark { font-size: 20px; gap: 7px; }
  .wordmark svg { width: 30px; }
  nav { font-size: 13px; gap: 16px; }
  nav a { padding: 9px; }
  .wordmark span, nav a span { display: none; }
}
</style>
