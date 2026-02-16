<script setup>
import { computed } from 'vue';

const props = defineProps({
  channelId: { type: Number, required: true },
  name: { type: String, default: 'Channel' },
  txAvailable: { type: String, default: 'NO' },
  txStatus: { type: String, default: 'UNKNOWN' },
  txType: { type: String, default: '' },
  audioGain: { type: String, default: '030' },
  intAudioGain: { type: String, default: '025' },
  buttonSts: { type: String, default: 'OFF' },
  ledRed: { type: String, default: 'OF' },
  ledGreen: { type: String, default: 'ON' },
  bpMicSelect: { type: String, default: 'UNKNOWN' },
  battCharge: { type: String, default: '000' },
  battRunTime: { type: String, default: '65535' },
  battHealth: { type: String, default: '255' },
  battTimeToFull: { type: String, default: '65535' },
  txDeviceId: { type: String, default: '' },
});

const emit = defineEmits([
  'send-command', 'refresh-channel'
]);

function send(template, vars = {}) {
  emit('send-command', { template, vars: { x: props.channelId, ...vars } });
}

// ─── Computed ──────────────────────────────────────────────
const gainDb = computed(() => parseInt(props.audioGain) - 25);
const intGainDb = computed(() => parseInt(props.intAudioGain) - 25);
const battPct = computed(() => {
  const v = parseInt(props.battCharge);
  return v >= 0 && v <= 100 ? v : null;
});
const battRunMins = computed(() => {
  const v = parseInt(props.battRunTime);
  if (v === 65532) return 'Wall Powered';
  if (v === 65533) return 'On Charger';
  if (v === 65534) return 'Calculating...';
  if (v === 65535) return 'Off';
  const h = Math.floor(v / 60);
  const m = v % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
});
const battHealthPct = computed(() => {
  const v = parseInt(props.battHealth);
  return v >= 0 && v <= 100 ? v + '%' : 'Unknown';
});
const txTypeName = computed(() => {
  const map = { MXW1: 'Bodypack', MXW2: 'Handheld', MXW6: 'Boundary', MXW8: 'Gooseneck' };
  return map[props.txType] || props.txType || '—';
});
const isActive = computed(() => props.txStatus === 'ACTIVE');
const isMuted = computed(() => props.txStatus === 'MUTE');

const statusColor = computed(() => {
  const map = { ACTIVE: '#4ade80', MUTE: '#ef4444', STANDBY: '#f59e0b', ON_CHARGER: '#60a5fa', UNKNOWN: '#64748b' };
  return map[props.txStatus] || '#64748b';
});

const ledRedLabel = computed(() => {
  const m = { ON: 'On', OF: 'Off', ST: 'Strobe', FL: 'Flash', PU: 'Pulse', NC: 'No Chg' };
  return m[props.ledRed] || props.ledRed;
});
const ledGreenLabel = computed(() => {
  const m = { ON: 'On', OF: 'Off', ST: 'Strobe', FL: 'Flash', PU: 'Pulse', NC: 'No Chg' };
  return m[props.ledGreen] || props.ledGreen;
});

// ─── Actions ───────────────────────────────────────────────
function setStatus(status) { send('TRANSMITTER.SET_TX_STATUS', { val: status }); }
function setGain(e) {
  const raw = parseInt(e.target.value) + 25;
  send('TRANSMITTER.SET_AUDIO_GAIN', { val: String(raw).padStart(3, '0') });
}
function setIntGain(e) {
  const raw = parseInt(e.target.value) + 25;
  send('TRANSMITTER.SET_INT_AUDIO_GAIN', { val: String(raw).padStart(3, '0') });
}
function setLed(color, value) {
  if (color === 'red') send('TRANSMITTER.SET_LED_STATUS', { rr: value, gg: 'NC' });
  else send('TRANSMITTER.SET_LED_STATUS', { rr: 'NC', gg: value });
}
function flashChannel() { send('MXWAPT.SET_CH_FLASH', {}); }
function unlinkChannel() { send('MXWAPT.SET_UNLINK', {}); }
function refresh() { emit('refresh-channel', props.channelId); }
</script>

<template>
  <div class="channel-card" :class="{ 'card-unavailable': txAvailable === 'NO' }">
    <!-- Top glow -->
    <div class="card-glow" :style="{ background: statusColor }"></div>

    <!-- Header row -->
    <div class="card-header">
      <div class="header-left">
        <span class="ch-badge">CH {{ channelId }}</span>
        <span class="tx-type-badge" v-if="txType">{{ txType }}</span>
      </div>
      <div class="header-right">
        <button class="icon-btn" @click="flashChannel" title="Flash/Identify">⚡</button>
        <button class="icon-btn" @click="refresh" title="Refresh">↻</button>
      </div>
    </div>

    <!-- Name & Type -->
    <h3 class="ch-name">{{ name.trim() || 'Unnamed' }}</h3>
    <span class="ch-type-label">{{ txTypeName }}</span>

    <!-- Status -->
    <div class="status-section">
      <div class="status-indicator">
        <div class="status-dot" :style="{ background: statusColor, boxShadow: '0 0 8px ' + statusColor }"></div>
        <span class="status-text">{{ txStatus }}</span>
      </div>
      <div class="status-btns">
        <button v-for="s in ['ACTIVE','MUTE','STANDBY','OFF']" :key="s"
                class="status-btn" :class="{ active: txStatus === s }"
                @click="setStatus(s)">{{ s }}</button>
      </div>
    </div>

    <!-- Battery -->
    <div class="battery-section">
      <div class="batt-row">
        <span class="batt-label">Battery</span>
        <span class="batt-pct" v-if="battPct !== null">{{ battPct }}%</span>
        <span class="batt-pct dimmed" v-else>N/A</span>
      </div>
      <div class="batt-bar-track">
        <div class="batt-bar-fill" :style="{ width: (battPct || 0) + '%',
          background: battPct > 30 ? '#4ade80' : battPct > 10 ? '#f59e0b' : '#ef4444' }"></div>
      </div>
      <div class="batt-details">
        <span>⏱ {{ battRunMins }}</span>
        <span>🏥 {{ battHealthPct }}</span>
      </div>
    </div>

    <!-- Audio Gain -->
    <div class="gain-section">
      <div class="gain-row">
        <label>Audio Gain</label>
        <span class="gain-val">{{ gainDb >= 0 ? '+' : '' }}{{ gainDb }} dB</span>
      </div>
      <input type="range" class="gain-slider" min="-25" max="35" :value="gainDb" @change="setGain" />
      <div class="gain-ticks"><span>-25</span><span>0</span><span>+35</span></div>
    </div>

    <!-- Internal Audio Gain -->
    <div class="gain-section">
      <div class="gain-row">
        <label>Internal Gain</label>
        <span class="gain-val">{{ intGainDb >= 0 ? '+' : '' }}{{ intGainDb }} dB</span>
      </div>
      <input type="range" class="gain-slider int" min="-25" max="15" :value="intGainDb" @change="setIntGain" />
      <div class="gain-ticks"><span>-25</span><span>0</span><span>+15</span></div>
    </div>

    <!-- LED Control -->
    <div class="led-section">
      <label>LED Control</label>
      <div class="led-row">
        <div class="led-group">
          <span class="led-label red">🔴 Red: {{ ledRedLabel }}</span>
          <div class="led-btns">
            <button v-for="opt in ['ON','OF','ST','FL','PU']" :key="opt"
                    class="led-btn" :class="{ active: ledRed === opt }"
                    @click="setLed('red', opt)">{{ opt }}</button>
          </div>
        </div>
        <div class="led-group">
          <span class="led-label green">🟢 Green: {{ ledGreenLabel }}</span>
          <div class="led-btns">
            <button v-for="opt in ['ON','OF','ST','FL','PU']" :key="opt"
                    class="led-btn" :class="{ active: ledGreen === opt }"
                    @click="setLed('green', opt)">{{ opt }}</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Info footer -->
    <div class="info-footer">
      <div class="info-item"><span class="info-lbl">Button</span><span :class="buttonSts === 'ON' ? 'val-on' : ''">{{ buttonSts }}</span></div>
      <div class="info-item"><span class="info-lbl">Mic Src</span><span>{{ bpMicSelect }}</span></div>
      <div class="info-item"><span class="info-lbl">TX ID</span><span>{{ txDeviceId.trim() || '—' }}</span></div>
    </div>

    <!-- Actions -->
    <div class="card-actions">
      <button class="action-btn danger" @click="unlinkChannel">Unlink</button>
    </div>

    <!-- Unavailable overlay -->
    <div class="unavailable-overlay" v-if="txAvailable === 'NO'">
      <span>Unavailable</span>
    </div>
  </div>
</template>

<style scoped>
.channel-card {
  position: relative;
  background: linear-gradient(145deg, #1a1a2e 0%, #13132a 100%);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.4);
  border: 1px solid rgba(255,255,255,0.06);
  transition: all 0.3s;
  overflow: hidden;
}
.channel-card:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(0,0,0,0.5); border-color: rgba(255,255,255,0.1); }
.card-unavailable { opacity: 0.5; }
.card-glow { position: absolute; top: 0; left: 0; right: 0; height: 3px; transition: background 0.3s; }

/* Header */
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.header-left { display: flex; gap: 6px; align-items: center; }
.ch-badge { font-size: 0.7rem; font-weight: 700; letter-spacing: .08em; background: rgba(255,255,255,.08); padding: 3px 8px; border-radius: 5px; color: #888; }
.tx-type-badge { font-size: 0.65rem; font-weight: 600; background: rgba(99,102,241,.2); color: #818cf8; padding: 2px 6px; border-radius: 4px; }
.header-right { display: flex; gap: 4px; }
.icon-btn { width: 28px; height: 28px; border: 1px solid rgba(255,255,255,.08); border-radius: 6px; background: rgba(255,255,255,.04); color: #94a3b8; font-size: 0.8rem; cursor: pointer; transition: all .2s; display: flex; align-items: center; justify-content: center; }
.icon-btn:hover { background: rgba(255,255,255,.1); color: #e2e8f0; }

/* Name */
.ch-name { margin: 0; font-size: 1.1rem; font-weight: 600; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ch-type-label { font-size: 0.7rem; color: #64748b; margin-bottom: 12px; display: block; }

/* Status */
.status-section { margin-bottom: 14px; }
.status-indicator { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.status-dot { width: 8px; height: 8px; border-radius: 50%; }
.status-text { font-size: 0.75rem; color: #94a3b8; text-transform: uppercase; letter-spacing: .05em; }
.status-btns { display: flex; gap: 4px; }
.status-btn { padding: 4px 8px; border: 1px solid rgba(255,255,255,.08); border-radius: 6px; background: rgba(255,255,255,.03); color: #64748b; font-size: 0.65rem; font-weight: 600; cursor: pointer; transition: all .2s; }
.status-btn:hover { background: rgba(255,255,255,.08); color: #e2e8f0; }
.status-btn.active { background: rgba(99,102,241,.2); color: #818cf8; border-color: rgba(99,102,241,.3); }

/* Battery */
.battery-section { margin-bottom: 14px; padding: 10px; background: rgba(255,255,255,.03); border-radius: 10px; }
.batt-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.batt-label { font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: .05em; }
.batt-pct { font-size: 0.85rem; font-weight: 700; color: #e2e8f0; }
.batt-pct.dimmed { color: #475569; }
.batt-bar-track { height: 4px; background: #1e293b; border-radius: 2px; overflow: hidden; margin-bottom: 6px; }
.batt-bar-fill { height: 100%; border-radius: 2px; transition: width .3s, background .3s; }
.batt-details { display: flex; justify-content: space-between; font-size: 0.65rem; color: #475569; }

/* Gain */
.gain-section { margin-bottom: 12px; }
.gain-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.gain-row label { font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: .04em; }
.gain-val { font-size: 0.8rem; font-weight: 600; color: #93c5fd; font-variant-numeric: tabular-nums; }
.gain-slider { -webkit-appearance: none; appearance: none; width: 100%; height: 5px; border-radius: 3px; background: linear-gradient(90deg, #1e293b, #334155); outline: none; cursor: pointer; }
.gain-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: linear-gradient(135deg, #60a5fa, #3b82f6); box-shadow: 0 0 8px rgba(59,130,246,.4); cursor: pointer; }
.gain-slider.int::-webkit-slider-thumb { background: linear-gradient(135deg, #a78bfa, #7c3aed); box-shadow: 0 0 8px rgba(124,58,237,.4); }
.gain-ticks { display: flex; justify-content: space-between; font-size: 0.6rem; color: #334155; margin-top: 2px; }

/* LED */
.led-section { margin-bottom: 14px; }
.led-section > label { font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: .04em; display: block; margin-bottom: 6px; }
.led-row { display: flex; flex-direction: column; gap: 6px; }
.led-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.led-label { font-size: 0.7rem; color: #94a3b8; min-width: 100px; }
.led-btns { display: flex; gap: 3px; }
.led-btn { padding: 3px 6px; border: 1px solid rgba(255,255,255,.06); border-radius: 4px; background: rgba(255,255,255,.03); color: #64748b; font-size: 0.6rem; font-weight: 600; cursor: pointer; transition: all .15s; }
.led-btn:hover { background: rgba(255,255,255,.08); color: #e2e8f0; }
.led-btn.active { background: rgba(99,102,241,.2); color: #818cf8; border-color: rgba(99,102,241,.3); }

/* Info footer */
.info-footer { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
.info-item { font-size: 0.65rem; color: #475569; display: flex; gap: 4px; padding: 3px 8px; background: rgba(255,255,255,.03); border-radius: 5px; }
.info-lbl { color: #334155; }
.val-on { color: #4ade80; font-weight: 600; }

/* Actions */
.card-actions { display: flex; gap: 6px; }
.action-btn { flex: 1; padding: 7px; border: 1px solid rgba(255,255,255,.06); border-radius: 8px; background: rgba(255,255,255,.03); color: #94a3b8; font-size: 0.7rem; font-weight: 600; cursor: pointer; transition: all .2s; text-align: center; }
.action-btn:hover { background: rgba(255,255,255,.08); }
.action-btn.danger:hover { border-color: rgba(239,68,68,.3); color: #ef4444; }

/* Unavailable overlay */
.unavailable-overlay { position: absolute; inset: 0; background: rgba(10,10,20,.7); display: flex; align-items: center; justify-content: center; backdrop-filter: blur(2px); border-radius: 16px; }
.unavailable-overlay span { font-size: 0.8rem; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: .1em; }
</style>
