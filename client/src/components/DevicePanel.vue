<script setup>
import { ref } from 'vue';

const props = defineProps({
  deviceId: { type: String, default: '' },
});

const emit = defineEmits(['send-command']);

const newDeviceId = ref('');
const meterChannel = ref(1);
const meterRate = ref(0);

function send(template, vars = {}) {
  emit('send-command', { template, vars });
}

function getDeviceId() { send('MXWAPT.GET_DEVICE_ID'); }
function setDeviceId() {
  if (newDeviceId.value.trim()) {
    send('MXWAPT.SET_DEVICE_ID', { val: newDeviceId.value.trim() });
    newDeviceId.value = '';
  }
}
function flashDevice() { send('MXWAPT.SET_FLASH'); }
function flashOff() { send('MXWAPT.SET_FLASH_OFF'); }
function setMeterRate() {
  send('MXWAPT.SET_METER_RATE', {
    x: meterChannel.value,
    val: String(meterRate.value).padStart(5, '0')
  });
}
function stopMetering() {
  send('MXWAPT.SET_METER_RATE', {
    x: meterChannel.value,
    val: '00000'
  });
}
</script>

<template>
  <div class="panel">
    <h2 class="panel-title">MXWAPT Device Settings</h2>

    <!-- Device ID -->
    <div class="panel-section">
      <h3>Device ID</h3>
      <div class="current-val">{{ deviceId.trim() || '—' }}</div>
      <div class="input-row">
        <input v-model="newDeviceId" placeholder="New Device ID (max 8 chars)" maxlength="8" class="text-input" />
        <button class="btn" @click="setDeviceId">Set</button>
        <button class="btn secondary" @click="getDeviceId">Refresh</button>
      </div>
    </div>

    <!-- Flash / Identify -->
    <div class="panel-section">
      <h3>Flash / Identify</h3>
      <p class="desc">Flash all LEDs on the device to identify it.</p>
      <div class="btn-row">
        <button class="btn" @click="flashDevice">⚡ Flash Device</button>
        <button class="btn secondary" @click="flashOff">Stop</button>
      </div>
    </div>

    <!-- Meter Rate -->
    <div class="panel-section">
      <h3>Audio/RF Metering</h3>
      <p class="desc">Enable SAMPLE messages for a channel at a specified interval.</p>
      <div class="meter-controls">
        <div class="meter-field">
          <label>Channel</label>
          <select v-model.number="meterChannel" class="select-input">
            <option v-for="i in 8" :key="i" :value="i">CH {{ i }}</option>
          </select>
        </div>
        <div class="meter-field">
          <label>Rate (ms)</label>
          <input type="number" v-model.number="meterRate" min="100" max="65535" step="100" class="num-input" placeholder="ms" />
        </div>
      </div>
      <div class="btn-row">
        <button class="btn" @click="setMeterRate">Start Metering</button>
        <button class="btn secondary" @click="stopMetering">Stop</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel { background: linear-gradient(145deg, #1a1a2e, #13132a); border-radius: 16px; padding: 24px; border: 1px solid rgba(255,255,255,.06); }
.panel-title { margin: 0 0 20px; font-size: 1.1rem; font-weight: 600; color: #e2e8f0; }
.panel-section { margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,.04); }
.panel-section:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
.panel-section h3 { margin: 0 0 8px; font-size: 0.85rem; font-weight: 600; color: #cbd5e1; }
.desc { font-size: 0.75rem; color: #475569; margin: 0 0 10px; }
.current-val { font-size: 0.9rem; color: #93c5fd; font-weight: 600; margin-bottom: 10px; font-family: 'JetBrains Mono', monospace; }
.input-row { display: flex; gap: 8px; align-items: center; }
.text-input { flex: 1; padding: 8px 12px; border: 1px solid rgba(255,255,255,.1); border-radius: 8px; background: rgba(255,255,255,.04); color: #e2e8f0; font-size: 0.8rem; outline: none; }
.text-input:focus { border-color: rgba(99,102,241,.4); }
.btn { padding: 8px 16px; border: none; border-radius: 8px; background: rgba(99,102,241,.2); color: #818cf8; font-size: 0.75rem; font-weight: 600; cursor: pointer; transition: all .2s; }
.btn:hover { background: rgba(99,102,241,.3); }
.btn.secondary { background: rgba(255,255,255,.04); color: #94a3b8; border: 1px solid rgba(255,255,255,.08); }
.btn.secondary:hover { background: rgba(255,255,255,.08); }
.btn-row { display: flex; gap: 8px; }
.meter-controls { display: flex; gap: 12px; margin-bottom: 10px; }
.meter-field { flex: 1; }
.meter-field label { display: block; font-size: 0.7rem; color: #64748b; margin-bottom: 4px; text-transform: uppercase; }
.select-input, .num-input { width: 100%; padding: 8px; border: 1px solid rgba(255,255,255,.1); border-radius: 8px; background: rgba(255,255,255,.04); color: #e2e8f0; font-size: 0.8rem; outline: none; box-sizing: border-box; }
.select-input option { background: #1a1a2e; }
</style>
