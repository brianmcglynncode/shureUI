<script setup>
import { ref } from 'vue';

const props = defineProps({
  serverConnected: Boolean,
  deviceConnected: Boolean
});

const emit = defineEmits(['save-config']);

const host = ref('127.0.0.1');
const port = ref(2202);
const serverUrl = ref('http://localhost:3000');

function save() {
  // In a real app, this might send an API call to the backend
  // to change the connection settings. For this demo, we'll just log it.
  console.log('Saving config:', { host: host.value, port: port.value, serverUrl: serverUrl.value });
}
</script>

<template>
  <div class="panel">
    <h2 class="panel-title">System Connection</h2>
    
    <div class="panel-section">
      <h3>Shure Device (MXCWAPT)</h3>
      <p class="desc">Configure the IP address and control port for the Shure Microflex Complete Wireless Access Point.</p>
      
      <div class="field">
        <label>IP Address</label>
        <input v-model="host" class="text-input" placeholder="127.0.0.1" />
      </div>
      
      <div class="field">
        <label>Port</label>
        <input v-model.number="port" type="number" class="text-input" placeholder="2202" />
      </div>
      
      <div class="status-card" :class="{ connected: deviceConnected }">
        <div class="status-header">
          <span class="dot"></span>
          <span>{{ deviceConnected ? 'OPERATIONAL' : 'DISCONNECTED' }}</span>
        </div>
        <div class="status-detail" v-if="deviceConnected">Latency: < 1ms</div>
      </div>
    </div>

    <div class="panel-section">
      <h3>Backend Interface</h3>
      <div class="field">
        <label>Middleware URL</label>
        <input v-model="serverUrl" class="text-input" placeholder="http://localhost:3000" />
      </div>
      <div class="status-card" :class="{ connected: serverConnected }">
        <div class="status-header">
          <span class="dot"></span>
          <span>{{ serverConnected ? 'ONLINE' : 'OFFLINE' }}</span>
        </div>
        <div class="status-detail">Socket.IO v4.7.2</div>
      </div>
    </div>

    <div class="actions-row">
      <button class="btn primary" @click="save">SAVE CONFIGURATION</button>
      <button class="btn secondary" @click="$emit('refresh-global')">FORCE RE-SYNC</button>
    </div>
  </div>
</template>


<style scoped>
.panel { background: var(--bg-card); border-radius: 16px; padding: 24px; border: 1px solid var(--border-color); backdrop-filter: blur(var(--blur-amount)); }
.panel-title { margin: 0 0 24px; font-size: 1rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; border-bottom: 1px solid var(--border-color); padding-bottom: 15px; }

.panel-section { margin-bottom: 30px; }
.panel-section h3 { margin: 0 0 8px; font-size: 0.85rem; font-weight: 700; color: var(--text-main); }
.desc { font-size: 0.7rem; color: var(--text-muted); margin: 0 0 15px; line-height: 1.4; }

.field { margin-bottom: 15px; }
.field label { display: block; font-size: 0.65rem; font-weight: 700; color: var(--text-muted); margin-bottom: 6px; text-transform: uppercase; }
.text-input { width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 10px; background: var(--bg-input); color: var(--text-main); font-size: 0.85rem; outline: none; transition: border-color 0.2s; }
.text-input:focus { border-color: var(--accent-primary); }

/* Status Cards */
.status-card { margin-top: 15px; background: var(--bg-input); border: 1px solid var(--border-color); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 4px; }
.status-card.connected { border-color: var(--accent-success); background: rgba(74, 222, 128, 0.05); }

.status-header { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; font-weight: 800; color: var(--text-muted); }
.status-card.connected .status-header { color: var(--accent-success); }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--text-muted); }
.status-card.connected .dot { background: var(--accent-success); box-shadow: 0 0 8px var(--accent-success); }

.status-detail { font-size: 0.65rem; color: var(--text-muted); margin-left: 16px; font-family: var(--font-mono); }

/* Actions */
.actions-row { display: grid; gap: 10px; margin-top: 10px; }
.btn { width: 100%; padding: 14px; border-radius: 10px; font-size: 0.75rem; font-weight: 800; cursor: pointer; transition: all 0.2s; letter-spacing: 0.05em; }
.btn.primary { background: var(--accent-primary); color: white; border: none; box-shadow: 0 4px 15px var(--accent-glow); }
.btn.primary:hover { transform: translateY(-2px); box-shadow: 0 6px 20px var(--accent-glow); }
.btn.secondary { background: transparent; border: 1px solid var(--border-color); color: var(--text-muted); }
.btn.secondary:hover { border-color: var(--text-muted); color: var(--text-main); }
</style>
