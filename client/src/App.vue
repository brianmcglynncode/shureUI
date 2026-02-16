<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { io } from 'socket.io-client';
import LoginView from './components/LoginView.vue';
import SeatControl from './components/SeatControl.vue';
import SynopticView from './components/SynopticView.vue';
import ConferencePanel from './components/ConferencePanel.vue';
import VotingPanel from './components/VotingPanel.vue';
import ConnectionSettings from './components/ConnectionSettings.vue';
import BaseModal from './components/BaseModal.vue';
import ThemePanel from './components/ThemePanel.vue';

// ─── App State ─────────────────────────────────────────────
const isLoggedIn = ref(false);
const showUserMenu = ref(false);
const activeModal = ref(null); // 'settings', 'voting', 'meeting', 'theme', 'logs'
const socket = ref(null);
const serverConnected = ref(false);
const deviceConnected = ref(false);
const currentView = ref('list'); // 'list', 'synoptic'
const currentTheme = ref('light'); // 'default', 'glass', 'light'
const logMessages = ref([]);

// Conference Global State
const operationMode = ref('AUTO');
const interruptMode = ref('NOT_ALLOWED');
const globalMute = ref('OFF');
const maxSpeakers = ref(4);
const votingState = ref('INACTIVE');
const votingConfig = ref('01');

// Seat Registry (1-10)
const seats = reactive({});
for (let i = 1; i <= 10; i++) {
  seats[i] = {
    seat: i, name: `Seat ${i}`, micStatus: 'OFF', requestList: 'NOT_IN_LIST',
    speakList: 'NOT_IN_LIST', available: 'AVAILABLE', gain: '030', priority: '1',
    role: i === 1 ? 'CHAIRMAN' : 'DELEGATE', battCharge: '000', battRunTime: '00000', flash: 'OFF'
  };
}

function handleLogin() {
  isLoggedIn.value = true;
  // Initialize socket only after login
  initSocket();
}

function setTheme(theme) {
  currentTheme.value = theme;
  document.documentElement.setAttribute('data-theme', theme);
}

// ─── Socket Logic ──────────────────────────────────────────
function initSocket() {
  if (socket.value) return;
  socket.value = io();
  socket.value.on('connect', () => { serverConnected.value = true; refreshAll(); });
  socket.value.on('disconnect', () => { serverConnected.value = false; });
  socket.value.on('status', (data) => { deviceConnected.value = data.connected; });
  socket.value.on('device-update', (parsed) => {
    addToLog(parsed.raw, 'in');
    if (parsed.seat !== null && seats[parsed.seat]) {
      const s = seats[parsed.seat];
      switch (parsed.param) {
        case 'MIC_STATUS': s.micStatus = parsed.value; break;
        case 'REQUEST_LIST_STATUS': s.requestList = parsed.value; break;
        case 'SPEAK_LIST_STATUS': s.speakList = parsed.value; break;
        case 'UNIT_AVAILABLE': s.available = parsed.value; break;
        case 'MIC_GAIN': s.gain = parsed.value; break;
        case 'MIC_PRIORITY': s.priority = parsed.value; break;
        case 'MIC_AGC': s.gain = parsed.value; break;
        case 'ROLE': s.role = parsed.value; break;
        case 'SEAT_NAME': s.name = parsed.value; break;
        case 'BATT_CHARGE': s.battCharge = parsed.value; break;
        case 'BATT_RUN_TIME': s.battRunTime = parsed.value; break;
        case 'FLASH': s.flash = parsed.value; break;
      }
    } else {
      switch (parsed.param) {
        case 'GLOBAL_MUTE': globalMute.value = parsed.value; break;
        case 'OPERATION_MODE': operationMode.value = parsed.value; break;
        case 'INTERRUPT_MODE': interruptMode.value = parsed.value; break;
        case 'MAX_TOTAL_SPEAKERS': maxSpeakers.value = parseInt(parsed.value); break;
        case 'VOTING_STATE': votingState.value = parsed.value; break;
        case 'VOTING_CONFIGURATION': votingConfig.value = parsed.value; break;
      }
    }
  });
}

onMounted(() => {
  document.addEventListener('click', closeMenuOutside);
  setTheme(currentTheme.value);
});

onUnmounted(() => {
  document.removeEventListener('click', closeMenuOutside);
});

function closeMenuOutside(e) {
  if (!e.target.closest('.user-menu-container')) {
    showUserMenu.value = false;
  }
}

// ─── Actions ───────────────────────────────────────────────
function sendCommand(data) {
  socket.value?.emit('command', data);
  if (data.raw) addToLog(data.raw, 'out');
}
function refreshSeat(seat) { socket.value?.emit('refresh-seat', seat); }
function refreshGlobal() { socket.value?.emit('refresh-global'); }
function refreshAll() { refreshGlobal(); Object.keys(seats).forEach(id => refreshSeat(id)); }
function addToLog(msg, dir) {
  logMessages.value.unshift({ id: Date.now(), msg, dir, time: new Date().toLocaleTimeString() });
  if (logMessages.value.length > 50) logMessages.value.pop();
}

function openModal(modal) {
  activeModal.value = modal;
  showUserMenu.value = false;
}

function openCommandPdf() {
  window.open('/MXCW-command-strings.pdf', '_blank');
  showUserMenu.value = false;
}
</script>

<template>
  <div class="app-root">
    <LoginView v-if="!isLoggedIn" @login-success="handleLogin" />
    
    <div v-else class="app-shell">
      <!-- Header -->
      <header class="app-header">
        <div class="header-left">
          <div class="brand">
            <svg viewBox="0 0 140 20" width="140" height="20" fill="currentColor" class="brand-svg">
              <text x="0" y="16" font-family="Inter, sans-serif" font-weight="700" font-size="18" letter-spacing="4">Legislate</text>
            </svg>
            <div class="brand-divider"></div>
            <span class="brand-sub">Control System</span>
          </div>
        </div>
        
        <div class="header-right">
          <!-- Status Dots (Compact) -->
          <div class="conn-status-compact" title="Connection Status">
             <div class="dot" :class="serverConnected ? 'on' : 'off'"></div>
             <div class="dot" :class="deviceConnected ? 'on' : 'off'"></div>
          </div>
          
          <!-- Avatar Menu -->
          <div class="user-menu-container">
            <button class="avatar-btn" @click.stop="showUserMenu = !showUserMenu">
              <div class="avatar-img">JD</div>
            </button>
            
            <Transition name="menu-drop">
              <div v-if="showUserMenu" class="dropdown-menu">
                <div class="menu-header">
                  <div class="user-name">John Doe</div>
                  <div class="user-role">Administrator</div>
                </div>
                <div class="menu-divider"></div>
                
                <button class="menu-item" @click="openModal('meeting')">
                  <span class="ico">🎙️</span> Meeting Settings
                </button>
                <button class="menu-item" @click="openModal('voting')">
                  <span class="ico">📊</span> Voting Control
                </button>
                <button class="menu-item" @click="openModal('settings')">
                  <span class="ico">⚙️</span> System Settings
                </button>
                
                <div class="menu-divider"></div>
                
                <button class="menu-item" @click="openModal('theme')">
                  <span class="ico">🎨</span> Appearance
                </button>
                <button class="menu-item" @click="openModal('logs')">
                  <span class="ico">📜</span> System Logs
                </button>
                <button class="menu-item" @click="openCommandPdf">
                  <span class="ico">📑</span> Command String
                </button>

                <div class="menu-divider"></div>

                <a href="/api-docs" target="_blank" class="menu-item">
                  <span class="ico">📘</span> API Documentation
                </a>
              </div>
            </Transition>
          </div>
        </div>
      </header>

      <!-- Content -->
      <main class="main-content">
        <!-- Seat Grid View (Full Width) -->
        <section class="seat-grid-view">
          <div class="grid-header">
            <div class="header-title-row">
              <h2>Seat Management</h2>
              <div class="view-toggles">
                <button class="view-btn" :class="{ active: currentView === 'list' }" @click="currentView = 'list'">Ξ LIST</button>
                <button class="view-btn" :class="{ active: currentView === 'synoptic' }" @click="currentView = 'synoptic'">◎ SYNOPTIC</button>
              </div>
            </div>
            <button class="refresh-all-btn" @click="refreshAll">RE-SYNC ALL</button>
          </div>
          
          <div v-if="currentView === 'list'" class="seat-grid">
            <SeatControl v-for="s in seats" :key="s.seat" v-bind="s" 
              :votingState="votingState" :votingConfig="votingConfig"
              @send-command="sendCommand" @refresh-seat="refreshSeat" />
          </div>

          <SynopticView v-else 
            :seats="seats"
            :votingState="votingState" :votingConfig="votingConfig"
            @send-command="sendCommand" @refresh-seat="refreshSeat"
          />
        </section>
      </main>

      <!-- Modals -->
      <BaseModal :isOpen="activeModal === 'meeting'" title="Meeting Settings" @close="activeModal = null">
        <ConferencePanel 
          :operationMode="operationMode" :interruptMode="interruptMode"
          :globalMute="globalMute" :maxSpeakers="maxSpeakers"
          :serverConnected="serverConnected" :deviceConnected="deviceConnected"
          @send-command="sendCommand" @refresh-global="refreshGlobal" />
      </BaseModal>

      <BaseModal :isOpen="activeModal === 'voting'" title="Voting Control" @close="activeModal = null">
        <VotingPanel 
          :votingState="votingState" :votingConfig="votingConfig"
          @send-command="sendCommand" />
      </BaseModal>

      <BaseModal :isOpen="activeModal === 'settings'" title="System Settings" @close="activeModal = null">
        <ConnectionSettings 
          :serverConnected="serverConnected" :deviceConnected="deviceConnected"
          @refresh-global="refreshGlobal" />
      </BaseModal>

      <BaseModal :isOpen="activeModal === 'theme'" title="Appearance" @close="activeModal = null" width="400px">
        <ThemePanel :currentTheme="currentTheme" @set-theme="setTheme" />
      </BaseModal>

      <BaseModal :isOpen="activeModal === 'logs'" title="System Logs" @close="activeModal = null" width="800px">
        <div class="modal-logs">
          <div v-for="l in logMessages" :key="l.id" class="log-entry" :class="l.dir">
            <span class="dir-icon">{{ l.dir === 'in' ? '←' : '→' }}</span>
            <span class="msg-content">{{ l.msg }}</span>
            <span class="time">{{ l.time }}</span>
          </div>
          <div v-if="logMessages.length === 0" class="no-logs">No activity recorded yet.</div>
        </div>
      </BaseModal>

    </div>
  </div>
</template>

<style>
/* Global styles remain same, specific overrides below */

/* Log Modal Styles */
.modal-logs { font-family: var(--font-mono); font-size: 0.8rem; background: var(--bg-input); border-radius: 8px; border: 1px solid var(--border-color); max-height: 500px; overflow-y: auto; }
.log-entry { display: flex; padding: 8px 16px; gap: 15px; border-bottom: 1px solid var(--border-color); }
.log-entry.in { color: var(--accent-success); }
.log-entry.out { color: var(--accent-primary); }
.msg-content { flex: 1; word-break: break-all; }
.time { color: var(--text-muted); }
.no-logs { padding: 20px; text-align: center; color: var(--text-muted); font-style: italic; }

:root {
  /* Default Theme (Cyberpunk Deep Blue) */
  --bg-app: #0f0f1a;
  --bg-panel: #1a1a2e;
  --bg-header: rgba(15,15,26,0.95);
  --bg-card: linear-gradient(135deg, #1e1e2f 0%, #15152a 100%);
  --bg-input: rgba(255,255,255,0.04);
  --border-color: rgba(255,255,255,0.06);
  --text-main: #e2e8f0;
  --text-muted: #64748b;
  --accent-primary: #818cf8;
  --accent-glow: rgba(129, 140, 248, 0.3);
  --accent-success: #4ade80;
  --accent-danger: #ef4444;
  --accent-warning: #fbbf24;
  --shadow-card: 0 10px 30px rgba(0,0,0,0.3);
  --font-main: 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --blur-amount: 0px;
}

[data-theme="glass"] {
  /* Glassmorphism Theme */
  --bg-app: radial-gradient(circle at 50% 50%, #2d1b4e 0%, #0f0f1a 100%);
  --bg-panel: rgba(255, 255, 255, 0.05); /* Ultra sheer */
  --bg-header: rgba(255, 255, 255, 0.05);
  --bg-card: rgba(255, 255, 255, 0.07);
  --bg-input: rgba(0,0,0,0.2);
  --border-color: rgba(255,255,255,0.15);
  --text-main: #ffffff;
  --text-muted: #94a3b8;
  --accent-primary: #c084fc; /* Purple accent */
  --accent-glow: rgba(192, 132, 252, 0.4);
  --shadow-card: 0 8px 32px rgba(0,0,0,0.2);
  --blur-amount: 16px;
}

[data-theme="light"] {
  /* Clean White Theme */
  --bg-app: #f1f5f9;
  --bg-panel: #ffffff;
  --bg-header: rgba(255,255,255,0.95);
  --bg-card: #ffffff;
  --bg-input: #f8fafc;
  --border-color: #e2e8f0;
  --text-main: #1e293b;
  --text-muted: #64748b;
  --accent-primary: #3b82f6; /* Blue accent */
  --accent-glow: rgba(59, 130, 246, 0.2);
  --accent-success: #16a34a;
  --accent-danger: #dc2626;
  --accent-warning: #d97706;
  --shadow-card: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);
  --blur-amount: 0px;
}

body { margin: 0; background: var(--bg-app); color: var(--text-main); font-family: var(--font-main); overflow: hidden; transition: background 0.3s; }

.app-shell { display: flex; flex-direction: column; height: 100vh; }

.app-header { 
  display: flex; justify-content: space-between; align-items: center; 
  padding: 0 40px; height: 70px; background: var(--bg-header);
  backdrop-filter: blur(20px); border-bottom: 1px solid var(--border-color); z-index: 100;
  transition: background 0.3s, border-color 0.3s;
}

.brand { display: flex; align-items: center; gap: 15px; }
.brand-divider { height: 24px; width: 1px; background: var(--border-color); }
.brand-sub { font-size: 0.75rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.2em; }
.brand-svg text { fill: var(--text-main); }

.header-right { display: flex; align-items: center; gap: 20px; }

/* Theme Switcher Removed from Header, now in Menu */
.conn-status-compact { display: flex; gap: 6px; padding: 0 10px; }
.conn-status-compact .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--text-muted); transition: all 0.3s; }
.conn-status-compact .dot.on { background: var(--accent-success); box-shadow: 0 0 8px var(--accent-success); }

/* Avatar Menu */
.user-menu-container { position: relative; }
.avatar-btn { background: none; border: none; cursor: pointer; padding: 0; }
.avatar-img { width: 40px; height: 40px; border-radius: 50%; background: var(--accent-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.9rem; border: 2px solid rgba(255,255,255,0.2); transition: all 0.2s; }
.avatar-btn:hover .avatar-img { border-color: white; transform: scale(1.05); }

.dropdown-menu {
  position: absolute; top: 120%; right: 0; width: 220px;
  background: var(--bg-panel); border: 1px solid var(--border-color);
  border-radius: 12px; box-shadow: var(--shadow-card);
  backdrop-filter: blur(var(--blur-amount));
  overflow: hidden; z-index: 1000;
  transform-origin: top right;
}

.menu-header { padding: 16px; background: var(--bg-input); border-bottom: 1px solid var(--border-color); }
.user-name { font-weight: 700; font-size: 0.9rem; color: var(--text-main); }
.user-role { font-size: 0.7rem; color: var(--text-muted); margin-top: 2px; }

.menu-item {
  display: flex; align-items: center; gap: 12px;
  width: 100%; padding: 12px 16px;
  background: none; border: none;
  color: var(--text-main); font-size: 0.85rem;
  text-align: left; cursor: pointer;
  transition: background 0.2s; text-decoration: none;
}
.menu-item:hover { background: var(--bg-input); }
.menu-item .ico { font-size: 1.1rem; }
.menu-divider { height: 1px; background: var(--border-color); margin: 4px 0; }

.menu-drop-enter-active, .menu-drop-leave-active { transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1); }
.menu-drop-enter-from, .menu-drop-leave-to { opacity: 0; transform: scale(0.95); }

/* Main Layout */
.main-content { flex: 1; overflow: hidden; display: flex; }

/* Grid */
.seat-grid-view { flex: 1; display: flex; flex-direction: column; background: var(--bg-app); padding: 40px; overflow-y: auto; position: relative; }
[data-theme="glass"] .seat-grid-view { background: transparent; }

.grid-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
.header-title-row { display: flex; align-items: center; gap: 30px; }
.grid-header h2 { margin: 0; font-size: 1.5rem; font-weight: 700; color: var(--text-main); }
.refresh-all-btn { background: var(--accent-primary); border: none; padding: 10px 20px; border-radius: 8px; color: white; font-weight: 700; font-size: 0.75rem; cursor: pointer; }

.view-toggles { display: flex; background: var(--bg-input); border: 1px solid var(--border-color); border-radius: 8px; padding: 4px; gap: 4px; }
.view-btn { background: none; border: none; color: var(--text-muted); padding: 6px 12px; font-size: 0.7rem; font-weight: 800; border-radius: 6px; cursor: pointer; transition: all 0.2s; }
.view-btn:hover { color: var(--text-main); }
.view-btn.active { background: var(--accent-primary); color: white; }

.seat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 24px; padding-bottom: 40px; }
</style>
