<script setup>
import { ref } from 'vue';

const emit = defineEmits(['login-success']);

const username = ref('');
const password = ref('');
const error = ref('');

function attemptsLogin() {
  if (username.value === 'cives' && password.value === 'cives') {
    emit('login-success');
  } else {
    error.value = 'Invalid credentials';
    setTimeout(() => error.value = '', 3000);
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="brand">
        <svg viewBox="0 0 140 20" width="140" height="24" fill="currentColor" class="brand-svg">
          <text x="0" y="16" font-family="Inter, sans-serif" font-weight="700" font-size="18" letter-spacing="4">Legislate</text>
        </svg>
      </div>
      
      <div class="form-group">
        <input v-model="username" type="text" placeholder="Username" @keyup.enter="attemptsLogin" />
        <input v-model="password" type="password" placeholder="Password" @keyup.enter="attemptsLogin" />
      </div>

      <button class="login-btn" @click="attemptsLogin">ENTER SYSTEM</button>
      
      <div class="error-msg" :class="{ show: error }">{{ error }}</div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  height: 100vh; display: flex; align-items: center; justify-content: center;
  background: var(--bg-app);
}

.login-card {
  width: 320px; padding: 40px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.5);
  backdrop-filter: blur(var(--blur-amount));
  display: flex; flex-direction: column; align-items: center; gap: 30px;
}

.brand-svg text { fill: var(--text-main); }

.form-group { width: 100%; display: flex; flex-direction: column; gap: 15px; }

input {
  width: 100%; padding: 14px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--text-main);
  outline: none; transition: border 0.3s;
  box-sizing: border-box; /* Fix sizing */
}

input:focus { border-color: var(--accent-primary); }

.login-btn {
  width: 100%; padding: 14px;
  background: var(--accent-primary);
  color: white; border: none;
  border-radius: 10px;
  font-weight: 800; letter-spacing: 0.1em;
  cursor: pointer; transition: all 0.2s;
  box-shadow: 0 4px 15px var(--accent-glow);
}

.login-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px var(--accent-glow); }

.error-msg {
  height: 20px; color: var(--accent-danger);
  font-size: 0.8rem; font-weight: 600;
  opacity: 0; transition: opacity 0.3s;
}
.error-msg.show { opacity: 1; }
</style>
