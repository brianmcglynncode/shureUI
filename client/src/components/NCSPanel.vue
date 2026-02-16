<script setup>
import { ref } from 'vue';

const emit = defineEmits(['send-command']);

const linkBay = ref(1);
const linkChannel = ref(1);
const linkIp = ref('192.168.1.50');
const linkType = ref('PRI');

const ncsDeviceBay = ref(1);
const ncsDeviceId = ref('');

function send(template, vars = {}) {
  emit('send-command', { template, vars });
}

function remoteLink() {
  const tmpl = linkType.value === 'SEC' ? 'MXWNCS.SET_SEC_REMOTE_LINK' : 'MXWNCS.SET_PRI_REMOTE_LINK';
  send(tmpl, { x: linkBay.value, y: linkChannel.value, ip: linkIp.value });
}

function getNcsDeviceId() {
  send('MXWNCS.GET_TX_DEVICE_ID', { x: ncsDeviceBay.value });
}

function setNcsDeviceId() {
  if (ncsDeviceId.value.trim()) {
    send('MXWNCS.SET_TX_DEVICE_ID', { x: ncsDeviceBay.value, val: ncsDeviceId.value.trim() });
    ncsDeviceId.value = '';
  }
}
</script>

<template>
  <div class="panel">
    <h2 class="panel-title">MXWNCS Charging Station</h2>
    <p class="panel-desc">These commands are sent to the MXWNCS IP address (not the APT).</p>

    <!-- Remote Link -->
    <div class="panel-section">
      <h3>Remote Link</h3>
      <p class="desc">Link a mic in a charger bay to an APT channel.</p>
      <div class="link-grid">
        <div class="field">
          <label>Priority</label>
          <select v-model="linkType" class="select-input">
            <option value="PRI">Primary</option>
            <option value="SEC">Secondary</option>
          </select>
        </div>
        <div class="field">
          <label>Charger Bay</label>
          <select v-model.number="linkBay" class="select-input">
            <option v-for="i in 8" :key="i" :value="i">Bay {{ i }}</option>
          </select>
        </div>
        <div class="field">
          <label>APT Channel</label>
          <select v-model.number="linkChannel" class="select-input">
            <option v-for="i in 8" :key="i" :value="i">CH {{ i }}</option>
          </select>
        </div>
        <div class="field">
          <label>APT IP Address</label>
          <input v-model="linkIp" placeholder="192.168.1.50" class="text-input" />
        </div>
      </div>
      <button class="btn" @click="remoteLink">🔗 Link</button>
    </div>

    <!-- NCS TX Device ID -->
    <div class="panel-section">
      <h3>Transmitter Device ID</h3>
      <p class="desc">Get or set the TX Device ID for a docked microphone.</p>
      <div class="link-grid two-col">
        <div class="field">
          <label>Charger Bay</label>
          <select v-model.number="ncsDeviceBay" class="select-input">
            <option v-for="i in 8" :key="i" :value="i">Bay {{ i }}</option>
          </select>
        </div>
        <div class="field">
          <label>Device ID (max 12 chars)</label>
          <input v-model="ncsDeviceId" placeholder="MIC-01" maxlength="12" class="text-input" />
        </div>
      </div>
      <div class="btn-row">
        <button class="btn" @click="setNcsDeviceId">Set ID</button>
        <button class="btn secondary" @click="getNcsDeviceId">Get ID</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel { background: linear-gradient(145deg, #1a1a2e, #13132a); border-radius: 16px; padding: 24px; border: 1px solid rgba(255,255,255,.06); }
.panel-title { margin: 0 0 4px; font-size: 1.1rem; font-weight: 600; color: #e2e8f0; }
.panel-desc { font-size: 0.75rem; color: #475569; margin: 0 0 20px; }
.panel-section { margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,.04); }
.panel-section:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
.panel-section h3 { margin: 0 0 6px; font-size: 0.85rem; font-weight: 600; color: #cbd5e1; }
.desc { font-size: 0.75rem; color: #475569; margin: 0 0 10px; }
.link-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
.link-grid.two-col { grid-template-columns: 1fr 1fr; }
.field label { display: block; font-size: 0.7rem; color: #64748b; margin-bottom: 4px; text-transform: uppercase; }
.text-input, .select-input { width: 100%; padding: 8px; border: 1px solid rgba(255,255,255,.1); border-radius: 8px; background: rgba(255,255,255,.04); color: #e2e8f0; font-size: 0.8rem; outline: none; box-sizing: border-box; }
.select-input option { background: #1a1a2e; }
.text-input:focus { border-color: rgba(99,102,241,.4); }
.btn { padding: 8px 16px; border: none; border-radius: 8px; background: rgba(99,102,241,.2); color: #818cf8; font-size: 0.75rem; font-weight: 600; cursor: pointer; transition: all .2s; }
.btn:hover { background: rgba(99,102,241,.3); }
.btn.secondary { background: rgba(255,255,255,.04); color: #94a3b8; border: 1px solid rgba(255,255,255,.08); }
.btn.secondary:hover { background: rgba(255,255,255,.08); }
.btn-row { display: flex; gap: 8px; }
</style>
