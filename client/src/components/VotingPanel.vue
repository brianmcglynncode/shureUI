<script setup>
import { computed } from 'vue';

const props = defineProps({
  votingState: { type: String, default: 'INACTIVE' },
  votingConfig: { type: String, default: '01' },
});

const emit = defineEmits(['send-command']);

const stateLabels = {
  INACTIVE: { label: 'Inactive', color: '#64748b' },
  ACTIVE:   { label: 'Active Session', color: '#4ade80' },
  PAUSE:    { label: 'Paused', color: '#fbbf24' },
  COMPLETE: { label: 'Complete', color: '#818cf8' }
};

const activeInfo = computed(() => stateLabels[props.votingState] || stateLabels.INACTIVE);

function startVote(config) {
  emit('send-command', { template: 'VOTING.SET_START_VOTE', vars: { config: config.padStart(2, '0') } });
}

function stopVote() {
  emit('send-command', { template: 'VOTING.SET_COMPLETE_VOTE' });
}

function pauseVote() {
  emit('send-command', { template: 'VOTING.SET_PAUSE_VOTE' });
}

function cancelVote() {
  emit('send-command', { template: 'VOTING.SET_CANCEL_VOTE' });
}

function resumeVote() {
  emit('send-command', { template: 'VOTING.SET_RESUME_VOTE' });
}
</script>

<template>
  <div class="voting-panel panel">
    <div class="panel-header">
      <h3 class="panel-title">Voting System</h3>
      <div class="vote-status-badge" :style="{ color: activeInfo.color, borderColor: activeInfo.color + '33', background: activeInfo.color + '11' }">
        <span class="pulse-dot" v-if="votingState === 'ACTIVE'" :style="{ backgroundColor: activeInfo.color }"></span>
        {{ activeInfo.label }}
      </div>
    </div>

    <!-- Session Detail -->
    <div class="voting-info" v-if="votingState !== 'INACTIVE'">
      <div class="info-row">
        <span>Configuration</span>
        <span class="val">#{{ votingConfig }}</span>
      </div>
    </div>

    <!-- Active Controls -->
    <div class="major-actions" v-if="votingState === 'ACTIVE' || votingState === 'PAUSE'">
      <button class="action-btn stop" @click="stopVote">
        <span class="ico">🏁</span> COMPLETE VOTE
      </button>
      <div class="sub-actions">
        <button v-if="votingState === 'ACTIVE'" class="action-btn pause" @click="pauseVote">PAUSE</button>
        <button v-if="votingState === 'PAUSE'" class="action-btn resume" @click="resumeVote">RESUME</button>
        <button class="action-btn cancel" @click="cancelVote">CANCEL</button>
      </div>
    </div>

    <!-- Start Controls -->
    <div class="start-actions" v-if="votingState === 'INACTIVE' || votingState === 'COMPLETE'">
      <h4 class="section-lbl">Launch Session</h4>
      <div class="config-grid">
        <button class="start-btn" @click="startVote('1')">
          <span class="num">01</span>
          <span class="lbl">2-Button (Y/N)</span>
        </button>
        <button class="start-btn" @click="startVote('3')">
          <span class="num">03</span>
          <span class="lbl">3-Button (Y/A/N)</span>
        </button>
        <button class="start-btn" @click="startVote('5')">
          <span class="num">05</span>
          <span class="lbl">5-Button Rating</span>
        </button>
      </div>
    </div>

    <!-- Results Visualization (Placeholder) -->
    <div class="results-visual" v-if="votingState === 'COMPLETE'">
      <h4 class="section-lbl">Final Results</h4>
      <div class="results-placeholder">
        <div class="bar-row"><div class="bar yes" style="width: 70%"></div><span>70% Yes</span></div>
        <div class="bar-row"><div class="bar no" style="width: 30%"></div><span>30% No</span></div>
      </div>
    </div>
  </div>
</template>


<style scoped>
.voting-panel { background: var(--bg-panel); border-radius: 16px; border: 1px solid var(--border-color); padding: 24px; backdrop-filter: blur(var(--blur-amount)); }
.panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.panel-title { margin: 0; font-size: 0.8rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; }

.vote-status-badge { display: flex; align-items: center; gap: 8px; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; padding: 6px 12px; border-radius: 99px; border: 1px solid; }
.pulse-dot { width: 6px; height: 6px; border-radius: 50%; box-shadow: 0 0 10px currentColor; animation: pulse 1.5s infinite; }
@keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(1.5); } 100% { opacity: 1; transform: scale(1); } }

.voting-info { margin-bottom: 24px; padding: 12px; background: var(--bg-input); border-radius: 10px; }
.info-row { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); font-weight: 600; }
.info-row .val { color: var(--accent-primary); }

/* Actions */
.major-actions { display: flex; flex-direction: column; gap: 12px; }
.action-btn { border: none; border-radius: 12px; padding: 14px; font-weight: 800; font-size: 0.75rem; cursor: pointer; transition: all 0.2s; letter-spacing: 0.05em; }
.action-btn.stop { background: var(--accent-primary); color: white; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 15px var(--accent-glow); }
.sub-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.action-btn.pause, .action-btn.resume { background: #334155; color: #cbd5e1; }
.action-btn.cancel { background: rgba(239, 68, 68, 0.1); color: var(--accent-danger); border: 1px solid rgba(239, 68, 68, 0.2); }

/* Start Section */
.section-lbl { font-size: 0.65rem; font-weight: 800; color: #475569; text-transform: uppercase; margin: 0 0 12px 2px; }
.config-grid { display: grid; gap: 10px; }
.start-btn { display: flex; align-items: center; gap: 15px; background: var(--bg-input); border: 1px solid var(--border-color); border-radius: 12px; padding: 15px; color: var(--text-main); cursor: pointer; transition: all 0.2s; text-align: left; }
.start-btn:hover { background: var(--border-color); transform: translateX(4px); }
.start-btn .num { font-family: var(--font-mono); font-size: 0.9rem; font-weight: 800; color: var(--accent-primary); }
.start-btn .lbl { font-size: 0.8rem; font-weight: 600; }

/* Results */
.results-visual { margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--border-color); }
.results-placeholder { display: flex; flex-direction: column; gap: 12px; }
.bar-row { display: flex; align-items: center; gap: 12px; font-size: 0.7rem; color: var(--text-muted); font-weight: 700; }
.bar { height: 8px; border-radius: 4px; }
.bar.yes { background: var(--accent-success); }
.bar.no { background: var(--accent-danger); }
</style>
