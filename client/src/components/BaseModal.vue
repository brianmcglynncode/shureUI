<script setup>
defineProps({
  isOpen: Boolean,
  title: String,
  width: { type: String, default: '500px' }
});

const emit = defineEmits(['close']);
</script>

<template>
  <Transition name="modal-fade">
    <div v-if="isOpen" class="modal-backdrop" @click.self="$emit('close')">
      <div class="modal-content" :style="{ width, maxWidth: '95vw' }">
        <div class="modal-header">
          <h3>{{ title }}</h3>
          <button class="modal-close-btn" @click="$emit('close')">×</button>
        </div>
        <div class="modal-body">
          <slot></slot>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-backdrop {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(5px);
  z-index: 1000;
  display: flex; align-items: center; justify-content: center;
}

[data-theme="light"] .modal-backdrop { background: rgba(255,255,255,0.7); }

.modal-content {
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.5);
  display: flex; flex-direction: column;
  max-height: 90vh;
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid var(--border-color);
  display: flex; justify-content: space-between; align-items: center;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-main);
  letter-spacing: 0.05em;
}

.modal-close-btn {
  background: none; border: none;
  font-size: 1.5rem; color: var(--text-muted);
  cursor: pointer; transition: color 0.2s;
  width: 32px; height: 32px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%;
}

.modal-close-btn:hover {
  background: var(--bg-input);
  color: var(--text-main);
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
}

/* Animations */
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }

.modal-fade-enter-active .modal-content { animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.modal-fade-leave-active .modal-content { animation: scaleIn 0.2s reverse ease-in; }

@keyframes scaleIn {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
</style>
