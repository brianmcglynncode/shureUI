<script setup>
import { ref } from 'vue';

const props = defineProps({
  operationMode: { type: String, default: 'AUTO' },
  interruptMode: { type: String, default: 'NOT_ALLOWED' },
  globalMute: { type: String, default: 'OFF' },
  maxSpeakers: { type: Number, default: 4 },
  serverConnected: Boolean,
  deviceConnected: Boolean
});

const emit = defineEmits(['send-command', 'refresh-global']);

const opModes = ['AUTO', 'MANUAL', 'FIFO', 'HANDSFREE'];
const intModes = [
  { val: 'NOT_ALLOWED', label: 'Not Allowed' },
  { val: 'HIGHER_PRIORITY', label: 'Higher Priority Only' },
  { val: 'EQUAL_AND_HIGHER_PRIORITY', label: 'Equal or Higher' }
];

function setOpMode(val) {
  emit('send-command', { template: 'CONFERENCE.SET_OPERATION_MODE', vars: { val } });
}

function setIntMode(val) {
  emit('send-command', { template: 'CONFERENCE.SET_INTERRUPT_MODE', vars: { val } });
}

function toggleGlobalMute() {
  const newVal = props.globalMute === 'ON' ? 'OFF' : 'ON';
  emit('send-command', { template: 'CONFERENCE.SET_GLOBAL_MUTE', vars: { val: newVal } });
}

function allDelegateOff() {
  emit('send-command', { template: 'CONFERENCE.SET_ALL_DELEGATE_MIC_OFF' });
}

function clearRequests() {
  emit('send-command', { template: 'CONFERENCE.SET_CLEAR_REQUEST_LIST' });
}

function nextMic() {
  emit('send-command', { template: 'CONFERENCE.SET_NEXT_MIC_ON' });
}

function setMaxSpeakers(e) {
  emit('send-command', { template: 'CONFERENCE.SET_MAX_TOTAL_SPEAKERS', vars: { val: e.target.value } });
}
</script>

<template>
  <div class="conf-sidebar">
    <!-- Master Actions -->
    <div class="panel actions-panel">
      <h3 class="panel-title">Master Control</h3>
      <div class="action-grid">
        <button class="action-btn mute-btn" :class="{ active: globalMute === 'ON' }" @click="toggleGlobalMute">
          <span class="ico">🔇</span>
          <span>GLOBAL MUTE</span>
        </button>
        <button class="action-btn off-btn" @click="allDelegateOff">
          <span class="ico">🎤</span>
          <span>ALL DELEGATES OFF</span>
        </button>
        <button class="action-btn next-btn" @click="nextMic">
          <span class="ico">➡️</span>
          <span>NEXT MIC ON</span>
        </button>
        <button class="action-btn clear-btn" @click="clearRequests">
          <span class="ico">🧹</span>
          <span>CLEAR REQUESTS</span>
        </button>
      </div>
    </div>

    <!-- Conference Setup -->
    <div class="panel settings-panel">
      <h3 class="panel-title">Conference Setup</h3>
      
      <div class="field">
        <label>Operation Mode</label>
        <div class="pill-selector">
          <button v-for="m in opModes" :key="m" 
                  @click="setOpMode(m)"
                  :class="{ active: operationMode === m }">
            {{ m }}
          </button>
        </div>
      </div>

      <div class="field">
        <label>Interruption Policy</label>
        <select :value="interruptMode" @change="setIntMode($event.target.value)" class="select-input">
          <option v-for="m in intModes" :key="m.val" :value="m.val">{{ m.label }}</option>
        </select>
      </div>

      <div class="field">
        <label>Max Speakers ({{ maxSpeakers }})</label>
        <input type="range" min="1" max="8" :value="maxSpeakers" @input="setMaxSpeakers" class="slider" />
      </div>
    </div>

  </div>
</template>


<style scoped>
.conf-sidebar { display: flex; flex-direction: column; gap: 20px; }
.panel { background: var(--bg-panel); border-radius: 16px; border: 1px solid var(--border-color); padding: 20px; backdrop-filter: blur(var(--blur-amount)); }
.panel-title { font-size: 0.75rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
.panel-title::after { content: ''; flex: 1; height: 1px; background: var(--border-color); }

/* Master Action Grid */
.action-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.action-btn { background: #334155; border: none; border-radius: 12px; padding: 12px; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 8px; transition: all 0.2s; }
.action-btn span:last-child { font-size: 0.65rem; font-weight: 800; color: #cbd5e1; text-align: center; }
.action-btn .ico { font-size: 1.2rem; }
.action-btn:hover { background: #475569; transform: scale(1.02); }
.action-btn.active.mute-btn { background: var(--accent-danger); }
.action-btn.active.mute-btn span { color: white; }

/* Fields & Pills */
.field { margin-bottom: 20px; }
.field label { display: block; font-size: 0.65rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 10px; }
.pill-selector { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.pill-selector button { background: var(--bg-input); border: 1px solid var(--border-color); border-radius: 8px; padding: 8px; font-size: 0.65rem; font-weight: 700; color: var(--text-muted); cursor: pointer; transition: all 0.2s; }
.pill-selector button:hover { border-color: var(--accent-primary); color: var(--text-main); }
.pill-selector button.active { background: var(--accent-primary); border-color: var(--accent-primary); color: white; box-shadow: 0 4px 12px var(--accent-glow); }

.select-input { width: 100%; background: var(--bg-input); border: 1px solid var(--border-color); border-radius: 8px; padding: 10px; color: var(--text-main); font-size: 0.8rem; outline: none; }
.slider { width: 100%; height: 4px; border-radius: 2px; -webkit-appearance: none; background: #334155; }
.slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; background: var(--accent-primary); border-radius: 50%; cursor: pointer; box-shadow: 0 0 8px var(--accent-glow); }

/* Status */
.status-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
.status-row { display: flex; align-items: center; gap: 10px; font-size: 0.75rem; color: var(--text-main); }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--text-muted); }
.dot.on { background: var(--accent-success); box-shadow: 0 0 10px var(--accent-success); }
.tag { font-size: 0.55rem; font-weight: 900; background: rgba(74, 222, 128, 0.1); color: var(--accent-success); padding: 2px 6px; border-radius: 4px; margin-left: auto; }
.refresh-btn { width: 100%; background: rgba(129, 140, 248, 0.1); color: var(--accent-primary); border: 1px solid rgba(129, 140, 248, 0.2); padding: 12px; border-radius: 10px; font-size: 0.7rem; font-weight: 800; cursor: pointer; transition: all 0.2s; }
.refresh-btn:hover { background: rgba(129, 140, 248, 0.2); }
</style>
