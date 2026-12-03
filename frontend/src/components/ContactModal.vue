<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import type { SiteProfile } from '@/types/portfolio';

const props = defineProps<{
  open: boolean;
  profile: SiteProfile;
}>();

const emit = defineEmits<{
  close: [];
}>();

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    emit('close');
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
      v-if="open"
      class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-slate-900/45 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="关于站主与联系方式"
      @click.self="emit('close')"
    >
      <div
        class="w-full max-w-lg rounded-t-[28px] sm:rounded-[28px] shadow-2xl border overflow-hidden flex flex-col"
        style="background: var(--site-surface); border-color: var(--site-border); color: var(--site-ink)"
      >
        <div
          class="px-5 py-4 border-b flex items-center justify-between gap-3"
          style="border-color: var(--site-border)"
        >
          <span class="text-sm font-bold">关于站主与联系方式</span>
          <button
            type="button"
            class="px-3 py-1.5 rounded-full text-xs font-medium border hover:opacity-80"
            style="background: var(--site-surface-muted); border-color: var(--site-border)"
            @click="emit('close')"
          >
            关闭 ✕
          </button>
        </div>

        <div class="p-6 space-y-4">
          <div class="flex items-center gap-3.5">
            <div
              class="w-12 h-12 rounded-2xl flex items-center justify-center text-base font-bold shrink-0"
              style="
                background: linear-gradient(135deg, var(--site-accent-end), var(--site-accent));
                color: var(--site-accent-ink);
              "
            >
              {{ profile.monogram }}
            </div>
            <div class="space-y-0.5 min-w-0">
              <div class="text-base font-bold truncate">{{ profile.siteName }}</div>
              <div class="text-xs truncate" style="color: var(--site-ink-secondary)">
                {{ profile.mobileTagline }}
              </div>
            </div>
          </div>

          <p class="text-xs leading-relaxed" style="color: var(--site-ink-secondary)">
            {{ profile.tagline }}
          </p>

          <div class="space-y-2">
            <a
              v-for="link in profile.contactLinks"
              :key="link.label"
              :href="link.url || '#'"
              :target="link.url?.startsWith('http') ? '_blank' : undefined"
              :rel="link.url?.startsWith('http') ? 'noopener noreferrer' : undefined"
              class="bento-panel rounded-2xl p-3.5 flex items-center justify-between text-xs hover:opacity-85 transition-opacity"
            >
              <span style="color: var(--site-ink-secondary)">{{ link.label }}</span>
              <span class="font-mono font-semibold" style="color: var(--site-accent)">
                {{ link.value }} ↗
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
