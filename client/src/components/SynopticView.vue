<script setup>
import { ref, computed } from 'vue';
import SeatControl from './SeatControl.vue';
import BaseModal from './BaseModal.vue';

const props = defineProps({
  seats: { type: Object, required: true },
  votingState: { type: String, default: 'INACTIVE' },
  votingConfig: { type: String, default: '01' }
});

const emit = defineEmits(['send-command', 'refresh-seat']);

const selectedSeatId = ref(null);

const seatList = computed(() => Object.values(props.seats).sort((a, b) => a.seat - b.seat));

// Calculate oval positions
const seatPositions = computed(() => {
  const list = seatList.value;
  const count = list.length;
  const width = 600; // Oval width radius
  const height = 250; // Oval height radius
  const centerX = 50; // %
  const centerY = 50; // %
  
  return list.map((seat, index) => {
    // Distribute seats around the oval
    // Start from -90deg (top) and go clockwise
    const angle = (index / count) * 2 * Math.PI - (Math.PI / 2);
    
    // Positioning logic (using percentage to be responsive-ish)
    // We modify x/y slightly to account for element size centering
    const x = 50 + (35 * Math.cos(angle)); // 35% radius horizontal
    const y = 50 + (35 * Math.sin(angle)); // 35% radius vertical
    
    return {
      ...seat,
      style: {
        left: `${x}%`,
        top: `${y}%`
      }
    };
  });
});

const selectedSeat = computed(() => {
  if (!selectedSeatId.value) return null;
  return props.seats[selectedSeatId.value];
});

function selectSeat(id) {
  selectedSeatId.value = id;
}

function close() {
  selectedSeatId.value = null;
}

function getColor(seat) {
  if (seat.micStatus === 'ON') return '#ef4444'; // Red
  if (seat.speakList === 'IN_LIST') return '#ef4444';
  if (seat.requestList === 'IN_LIST') return '#4ade80'; // Green
  return '#475569'; // Slate-600 (Idle)
}
</script>

<template>
  <div class="synoptic-room">
    <!-- The Table -->
    <div class="conference-table">
      <div class="table-surface"></div>
      
      <!-- Seats -->
      <div v-for="s in seatPositions" :key="s.seat" 
           class="seat-marker" 
           :style="s.style"
           @click="selectSeat(s.seat)">
        
        <div class="seat-icon" :style="{ background: getColor(s), boxShadow: `0 0 15px ${getColor(s)}` }">
          <span class="seat-num">{{ s.seat }}</span>
        </div>
        
        <!-- Label below -->
        <div class="seat-label" :class="{ active: s.micStatus === 'ON' }">
          {{ s.name }}
        </div>
      </div>
    </div>

    <!-- Instructions -->
    <div class="synoptic-legend">
      <div class="legend-item"><span class="dot red"></span> Live / Speaking</div>
      <div class="legend-item"><span class="dot green"></span> Requesting</div>
      <div class="legend-item"><span class="dot grey"></span> Idle</div>
      <div class="legend-hint">Click any seat for full controls</div>
    </div>

    <!-- Modal -->
    <BaseModal :isOpen="!!selectedSeat" :title="selectedSeat ? selectedSeat.name : ''" @close="close">
      <SeatControl v-if="selectedSeat" v-bind="selectedSeat"
        :votingState="votingState" :votingConfig="votingConfig"
        @send-command="(p) => emit('send-command', p)"
        @refresh-seat="(p) => emit('refresh-seat', p)" />
    </BaseModal>
  </div>
</template>

<style scoped>

/* CSS Variables for Synoptic View */
.synoptic-room {
  position: relative;
  width: 100%;
  height: 100%;
  /* background managed by parent/theme */
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.conference-table {
  position: relative;
  width: 80%;
  height: 70%;
  max-width: 1300px; /* Increased size since sidebar is gone */
}

.table-surface {
  position: absolute;
  inset: 10%; /* Larger table */
  background: var(--bg-card);
  border: 2px solid var(--border-color);
  border-radius: 50%;
  box-shadow: var(--shadow-card);
  backdrop-filter: blur(var(--blur-amount));
}

.seat-marker {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: transform 0.2s;
  z-index: 10;
}

.seat-marker:hover {
  transform: translate(-50%, -50%) scale(1.1);
  z-index: 20;
}

.seat-icon {
  width: 56px; /* Larger icons */
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid rgba(255,255,255,0.2);
  transition: all 0.3s;
}

.seat-num {
  font-weight: 800;
  color: white;
  font-size: 1.1rem;
  text-shadow: 0 1px 2px rgba(0,0,0,0.5);
}

.seat-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-muted);
  background: var(--bg-input);
  padding: 4px 8px;
  border-radius: 6px;
  white-space: nowrap;
  border: 1px solid var(--border-color);
}

.seat-label.active {
  color: var(--accent-danger);
  border-color: var(--accent-danger);
}

/* Legend */
.synoptic-legend {
  position: absolute;
  bottom: 30px;
  left: 30px;
  background: var(--bg-panel);
  padding: 20px;
  border-radius: 16px;
  border: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 12px;
  backdrop-filter: blur(var(--blur-amount));
  box-shadow: var(--shadow-card);
}

.legend-item { display: flex; align-items: center; gap: 10px; font-size: 0.8rem; color: var(--text-main); font-weight: 600; }
.legend-hint { margin-top: 8px; font-size: 0.7rem; color: var(--text-muted); font-style: italic; }
.dot { width: 10px; height: 10px; border-radius: 50%; }
.dot.red { background: var(--accent-danger); box-shadow: 0 0 8px var(--accent-danger); }
.dot.green { background: var(--accent-success); box-shadow: 0 0 8px var(--accent-success); }
.dot.grey { background: var(--text-muted); }

</style>
