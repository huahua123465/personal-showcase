<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';

function handlePointerMove(event: PointerEvent) {
  const target = event.target as HTMLElement | null;
  const card = target?.closest('.bento-card') as HTMLElement | null;
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  card.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

onMounted(() => {
  document.addEventListener('pointermove', handlePointerMove, { passive: true });
});

onUnmounted(() => {
  document.removeEventListener('pointermove', handlePointerMove);
});
</script>

<template>
  <div class="site-canvas">
    <RouterView />
  </div>
</template>
