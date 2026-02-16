<script setup>
defineProps({
  currentTheme: String
});

const emit = defineEmits(['set-theme']);

const themes = [
  { id: 'default', name: 'Default (Deep Blue)', icon: '🌑' },
  { id: 'glass', name: 'Glassmorphism', icon: '💠' },
  { id: 'light', name: 'Clean White', icon: '☀️' }
];
</script>

<template>
  <div class="theme-panel">
    <div class="theme-grid">
      <button v-for="t in themes" :key="t.id"
        class="theme-card"
        :class="{ active: currentTheme === t.id }"
        @click="emit('set-theme', t.id)">
        <div class="theme-icon">{{ t.icon }}</div>
        <div class="theme-name">{{ t.name }}</div>
        <div class="theme-check" v-if="currentTheme === t.id">✓</div>
      </button>
    </div>
  </div>
</template>

<style scoped>
.theme-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }

.theme-card {
  display: flex; align-items: center; gap: 15px;
  background: var(--bg-input); border: 1px solid var(--border-color);
  padding: 15px; border-radius: 12px;
  cursor: pointer; transition: all 0.2s;
  text-align: left; position: relative;
}

.theme-card:hover {
  border-color: var(--accent-primary);
  background: var(--bg-panel);
}

.theme-card.active {
  background: var(--bg-card);
  border-color: var(--accent-primary);
  box-shadow: 0 4px 15px var(--accent-glow);
}

.theme-icon { font-size: 1.5rem; }
.theme-name { font-weight: 700; color: var(--text-main); font-size: 0.9rem; }
.theme-check { margin-left: auto; color: var(--accent-success); font-weight: 800; }
</style>
