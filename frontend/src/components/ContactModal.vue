<script setup lang="ts">
import { ref, watch } from 'vue';
import type { SiteProfile } from '@/types/portfolio';

const props = defineProps<{ open: boolean; profile: SiteProfile }>();
const emit = defineEmits<{ close: [] }>();
const dialog = ref<HTMLDialogElement>();
watch(() => props.open, open => open ? dialog.value?.showModal() : dialog.value?.close(), { flush: 'post' });
</script>

<template>
  <dialog ref="dialog" aria-labelledby="about-title" @close="emit('close')" @click.self="dialog?.close()">
    <section>
      <button type="button" aria-label="关闭" @click="dialog?.close()">×</button>
      <h2 id="about-title">你好，我是林野。</h2>
      <p>我做界面设计、三维建模，也写软件。这里收录了我的作品，你可以翻看应用的每一屏，或从不同角度看看模型的细节。</p>
      <template v-for="link in profile.contactLinks" :key="link.label">
        <a v-if="link.url && !link.value.endsWith('.example.dev')" :href="link.url" target="_blank" rel="noopener noreferrer">{{ link.label }} ↗</a>
      </template>
    </section>
  </dialog>
</template>

<style scoped>
dialog { margin: auto; width: min(90%, 430px); border-radius: 20px; color: #15283f; }
dialog::backdrop { background: #08162985; backdrop-filter: blur(6px); }
section { padding: 44px 32px 32px; }
button { position: absolute; top: 12px; right: 14px; width: 36px; height: 36px; font-size: 23px; }
h2 { font-size: 26px; font-weight: bold; }
p { color: #4f5e70; font-size: 15px; line-height: 1.9; margin: 16px 0 24px; }
a { display: inline-block; padding: 11px 18px; border-radius: 32px; background: #19395f; color: white; font-size: 14px; }
</style>
