<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  seat: { type: Number, required: true },
  name: { type: String, default: 'Seat' },
  micStatus: { type: String, default: 'OFF' }, // ON, OFF
  requestList: { type: String, default: 'NOT_IN_LIST' }, // IN_LIST, NOT_IN_LIST
  speakList: { type: String, default: 'NOT_IN_LIST' }, // IN_LIST, NOT_IN_LIST
  available: { type: String, default: 'AVAILABLE' }, // AVAILABLE, OFFLINE, NOT_REGISTERED
  gain: { type: String, default: '030' }, // actual = val - 30
  priority: { type: String, default: '1' },
  role: { type: String, default: 'DELEGATE' },
  battCharge: { type: String, default: '000' },
  battRunTime: { type: String, default: '00000' },
  flash: { type: String, default: 'OFF' },
  votingState: { type: String, default: 'INACTIVE' },
  votingConfig: { type: String, default: '01' },
});

const emit = defineEmits(['send-command', 'refresh-seat', 'cast-vote']);

// ─── Local State ───────────────────────────────────────────
const lastVote = ref(null); // Local state to show what was clicked

// ─── Computed ──────────────────────────────────────────────
const gainDb = computed(() => {
  if (props.gain === 'UNKNOWN') return 0;
  return parseInt(props.gain) - 30;
});

const isChairman = computed(() => props.role === 'CHAIRMAN');
const isOnline = computed(() => props.available === 'AVAILABLE');
const isOffline = computed(() => props.available === 'OFFLINE');

const statusColor = computed(() => {
  if (props.micStatus === 'ON') return '#ef4444'; // Red for On
  if (props.speakList === 'IN_LIST') return '#ef4444'; // Red for speaker
  if (props.requestList === 'IN_LIST') return '#4ade80'; // Green for request
  return '#64748b'; // Gray for Idle
});

const statusLabel = computed(() => {
  if (props.micStatus === 'ON') return 'MICROPHONE LIVE';
  if (props.speakList === 'IN_LIST') return 'IN SPEAKER LIST';
  if (props.requestList === 'IN_LIST') return 'IN REQUEST LIST';
  return props.available;
});

// ─── Actions ───────────────────────────────────────────────
function castVote(val) {
  lastVote.value = val;
  emit('send-command', { 
    raw: `< SET ${props.seat} CAST_VOTE ${val} >` 
  });
}

// Reset local vote when session ends or changes
watch(() => props.votingState, (newS) => {
  if (newS === 'INACTIVE' || newS === 'ACTIVE') lastVote.value = null;
});

function toggleMic() {
  const newVal = props.micStatus === 'ON' ? 'OFF' : 'ON';
  emit('send-command', { template: 'CONFERENCE.SET_MIC_STATUS', vars: { seat: props.seat, val: newVal } });
}

function requestSpeak() {
  emit('send-command', { template: 'CONFERENCE.SET_SPEAK_REQUEST', vars: { seat: props.seat } });
}

function releaseSpeak() {
  emit('send-command', { template: 'CONFERENCE.SET_SPEAK_RELEASE', vars: { seat: props.seat } });
}

function setGain(e) {
  const val = String(parseInt(e.target.value) + 30).padStart(3, '0');
  emit('send-command', { template: 'SEAT.SET_MIC_GAIN', vars: { seat: props.seat, val } });
}

function toggleIdentify() {
  const val = props.flash === 'ON' ? 'OFF' : 'ON';
  emit('send-command', { template: 'SEAT.SET_FLASH', vars: { seat: props.seat, val } });
}

function refresh() {
  emit('refresh-seat', props.seat);
}
</script>

<template>
  <div class="seat-card" :class="{ 'is-offline': isOffline, 'is-not-reg': !isOnline }">
    <!-- Header: Status Glow -->
    <div class="card-glow" :style="{ background: statusColor, boxShadow: '0 0 10px ' + statusColor }"></div>

    <div class="card-header">
      <div class="header-main">
        <span class="seat-badge">SEAT {{ seat }}</span>
        <span class="role-badge" :class="role.toLowerCase()">{{ role }}</span>
      </div>
      <div class="header-actions">
        <button class="hdr-btn" @click="toggleIdentify" :class="{ active: flash === 'ON' }" title="Identify Unit">⚡</button>
        <button class="hdr-btn" @click="refresh" title="Refresh Seat State">↻</button>
      </div>
    </div>

    <!-- Name & Status -->
    <div class="identity-section">
      <h3 class="seat-name">{{ name }}</h3>
      <div class="status-msg" v-if="votingState !== 'ACTIVE'">
        <span class="status-dot" :style="{ background: statusColor }"></span>
        <span class="status-text">{{ statusLabel }}</span>
      </div>
      <div class="voting-active-badge" v-else>
        <span class="pulse-dot"></span>
        VOTING IN PROGRESS
      </div>
    </div>

    <!-- Main Controls -->
    <div class="controls-section">
      <!-- Voting Buttons (Only when active) -->
      <div v-if="votingState === 'ACTIVE'" class="voting-grid">
        <template v-if="votingConfig === '01'">
          <button class="vote-btn yes" :class="{ selected: lastVote === '1' }" @click="castVote('1')">YES</button>
          <button class="vote-btn no" :class="{ selected: lastVote === '2' }" @click="castVote('2')">NO</button>
        </template>
        <template v-else-if="votingConfig === '03'">
          <button class="vote-btn yes" :class="{ selected: lastVote === '1' }" @click="castVote('1')">YES</button>
          <button class="vote-btn abstain" :class="{ selected: lastVote === '2' }" @click="castVote('2')">ABS</button>
          <button class="vote-btn no" :class="{ selected: lastVote === '3' }" @click="castVote('3')">NO</button>
        </template>
        <template v-else-if="votingConfig === '05'">
          <button v-for="n in 5" :key="n" class="vote-btn rating" :class="{ selected: lastVote === String(n) }" @click="castVote(String(n))">
            {{ n }}
          </button>
        </template>
      </div>

      <!-- Standard PTT Controls -->
      <div v-else class="primary-btns">
        <button v-if="micStatus === 'OFF' && speakList === 'NOT_IN_LIST'" 
                class="ctrl-btn request" @click="requestSpeak"
                :disabled="requestList === 'IN_LIST'">
          {{ requestList === 'IN_LIST' ? 'REQUESTED' : 'REQUEST SPEAK' }}
        </button>
        <button v-if="micStatus === 'ON' || speakList === 'IN_LIST' || requestList === 'IN_LIST'" 
                class="ctrl-btn release" @click="releaseSpeak">
          RELEASE
        </button>
        <button class="ctrl-btn mic-toggle" :class="{ 'is-on': micStatus === 'ON' }"
                @click="toggleMic">
          {{ micStatus === 'ON' ? 'MIC OFF' : 'MIC ON' }}
        </button>
      </div>

      <!-- Volume Slider -->
      <div class="volume-slider">
        <div class="vol-label">
          <span>Unit Gain</span>
          <span class="vol-val">{{ gainDb }} dB</span>
        </div>
        <input type="range" min="-30" max="10" :value="gainDb" @change="setGain" class="slider" />
        <div class="vol-marks"><span>-30</span><span>0</span><span>+10</span></div>
      </div>
    </div>

    <!-- Stats Footer -->
    <div class="card-footer">
      <div class="stat-item">
        <span class="stat-lbl">Prior:</span>
        <span class="stat-val">{{ priority }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-lbl">Batt:</span>
        <span class="stat-val" :class="{ low: parseInt(battCharge) < 20 }">{{ battCharge }}%</span>
      </div>
      <div class="stat-item">
        <span class="stat-lbl">Time:</span>
        <span class="stat-val">{{ Math.floor(parseInt(battRunTime)/60) }}h {{ parseInt(battRunTime)%60 }}m</span>
      </div>
    </div>

    <!-- Offline Overlay -->
    <div class="offline-overlay" v-if="isOffline || !isOnline">
      <span>{{ available === 'OFFLINE' ? 'OFFLINE' : 'DEREGISTERED' }}</span>
    </div>
  </div>
</template>

<style scoped>
/* ─── Styles ─── */
.seat-card {
  position: relative;
  background: var(--bg-card);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-card);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  backdrop-filter: blur(var(--blur-amount));
}

.seat-card:hover { transform: translateY(-4px); box-shadow: 0 15px 40px rgba(0,0,0,0.2); border-color: var(--accent-primary); }
.card-glow { position: absolute; top: 0; left: 0; right: 0; height: 3px; z-index: 10; }

/* Header */
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.header-main { display: flex; gap: 8px; align-items: center; }
.seat-badge { font-family: var(--font-mono); font-size: 0.7rem; font-weight: 700; color: var(--accent-primary); background: var(--bg-input); padding: 4px 8px; border-radius: 6px; letter-spacing: 0.1em; }
.role-badge { font-size: 0.65rem; font-weight: 800; text-transform: uppercase; padding: 3px 6px; border-radius: 4px; }
.role-badge.delegate { color: var(--text-muted); background: var(--bg-input); }
.role-badge.chairman { color: var(--accent-warning); background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.2); }
.header-actions { display: flex; gap: 6px; }
.hdr-btn { width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-input); color: var(--text-muted); font-size: 0.8rem; cursor: pointer; transition: all 0.2s; }
.hdr-btn:hover { color: var(--text-main); background: var(--border-color); }
.hdr-btn.active { color: var(--accent-warning); background: rgba(251,191,36,0.1); border-color: rgba(251,191,36,0.3); }

/* Identity */
.identity-section { margin-bottom: 20px; }
.seat-name { margin: 0 0 6px 0; font-size: 1.2rem; font-weight: 600; color: var(--text-main); }
.status-msg { display: flex; align-items: center; gap: 8px; }
.status-dot { width: 7px; height: 7px; border-radius: 50%; }
.status-text { font-size: 0.75rem; font-weight: 700; color: var(--text-muted); letter-spacing: 0.05em; text-transform: uppercase; }

/* Controls */
.controls-section { margin-bottom: 20px; }
.primary-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 18px; }
.ctrl-btn { padding: 10px; border-radius: 10px; border: none; font-weight: 700; font-size: 0.75rem; cursor: pointer; transition: all 0.2s; letter-spacing: 0.05em; }
.ctrl-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.ctrl-btn.request { background: var(--accent-success); color: #022c22; }
.ctrl-btn.request:hover:not(:disabled) { transform: scale(1.02); box-shadow: 0 0 15px rgba(74,222,128,0.4); }
.ctrl-btn.release { background: var(--bg-input); color: var(--text-main); border: 1px solid var(--border-color); }
.ctrl-btn.release:hover { background: var(--border-color); }
.ctrl-btn.mic-toggle { background: #334155; color: #94a3b8; }
.ctrl-btn.mic-toggle.is-on { background: var(--accent-danger); color: white; animation: pulse-red 2s infinite; }
@keyframes pulse-red { 0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); } 70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); } }

/* Voting UI */
.voting-active-badge { display: flex; align-items: center; gap: 8px; font-size: 0.7rem; font-weight: 800; color: var(--accent-warning); background: rgba(251,191,36,0.1); padding: 4px 10px; border-radius: 6px; border: 1px solid rgba(251,191,36,0.2); }
.voting-active-badge .pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent-warning); box-shadow: 0 0 10px var(--accent-warning); animation: pulse 1.5s infinite; }
@keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.3; } 100% { opacity: 1; } }

.voting-grid { display: flex; gap: 8px; margin-bottom: 18px; }
.vote-btn { flex: 1; padding: 12px 8px; border-radius: 10px; border: 1px solid var(--border-color); background: var(--bg-input); color: var(--text-muted); font-weight: 800; font-size: 0.7rem; cursor: pointer; transition: all 0.2s; }
.vote-btn:hover { background: var(--border-color); }
.vote-btn.selected { color: white; border-color: currentColor; box-shadow: 0 0 15px currentColor; }
.vote-btn.yes.selected { background: #16a34a; color: #4ade80; }
.vote-btn.no.selected { background: #dc2626; color: #f87171; }
.vote-btn.abstain.selected { background: #4b5563; color: #94a3b8; }
.vote-btn.rating.selected { background: var(--accent-primary); color: white; }

/* Volume Slider */
.volume-slider { padding: 12px; background: var(--bg-input); border-radius: 12px; }
.vol-label { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.7rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase; }
.vol-val { color: var(--accent-primary); }
.slider { width: 100%; height: 4px; background: #334155; border-radius: 2px; outline: none; -webkit-appearance: none; cursor: pointer; }
.slider::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; background: var(--accent-primary); border-radius: 50%; cursor: pointer; box-shadow: 0 0 8px var(--accent-glow); }
.vol-marks { display: flex; justify-content: space-between; padding-top: 4px; font-size: 0.6rem; color: var(--text-muted); font-weight: 600; }

/* Stats */
.card-footer { display: flex; justify-content: space-between; gap: 8px; padding-top: 16px; border-top: 1px solid var(--border-color); }
.stat-item { display: flex; flex-direction: column; gap: 2px; }
.stat-lbl { font-size: 0.6rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase; }
.stat-val { font-size: 0.75rem; font-weight: 600; color: var(--text-muted); font-family: var(--font-mono); }
.stat-val.low { color: var(--accent-danger); }

/* Overlay */
.offline-overlay { position: absolute; inset: 0; background: rgba(15,15,30,0.8); backdrop-filter: blur(2px); display: flex; align-items: center; justify-content: center; z-index: 50; }
[data-theme="light"] .offline-overlay { background: rgba(255,255,255,0.8); }
.offline-overlay span { font-weight: 800; font-size: 0.9rem; letter-spacing: 0.2em; color: var(--text-muted); border: 2px solid var(--text-muted); padding: 12px 20px; border-radius: 12px; transform: rotate(-5deg); }
</style>
