// SHURE Microflex Complete Wireless (MXCWAPT) Command Strings
// Connection: TCP/IP, Port 2202
// Seat Number: 1-65535, 0 = All (where applicable)

const CONFERENCE = {
  // Microphone Control
  GET_MIC_STATUS: '< GET {seat} MIC_STATUS >',
  SET_MIC_STATUS: '< SET {seat} MIC_STATUS {val} >', // ON, OFF

  // Speaker/Request Lists
  SET_SPEAK_REQUEST: '< SET {seat} SPEAK_REQUEST {val} >',
  SET_SPEAK_RELEASE: '< SET {seat} SPEAK_RELEASE {val} >',
  SET_ALL_DELEGATE_MIC_OFF: '< SET ALL_DELEGATE_MIC_OFF {val} >',
  SET_NEXT_MIC_ON: '< SET NEXT_MIC_ON {val} >',
  sET_CLEAR_REQUEST_LIST: '< SET CLEAR_REQUEST_LIST {val} >',

  // Audio Routing & Levels
  SET_EXCLUSIVE_MUTE: '< SET {seat} EXCLUSIVE_MUTE {val} >', // ON, OFF
  GET_LOUDSPEAKER_VOLUME: '< GET LOUDSPEAKER_VOLUME >',
  SET_LOUDSPEAKER_VOLUME: '< SET LOUDSPEAKER_VOLUME {val} >', // 000-060
  SET_AUDIO_INPUT_SPEAKLIST: '< SET AUDIO_INPUT_SPEAKLIST {val} >', // ON, OFF

  // Global Mute/Mode
  GET_GLOBAL_MUTE: '< GET GLOBAL_MUTE >',
  SET_GLOBAL_MUTE: '< SET GLOBAL_MUTE {val} >', // ON, OFF
  GET_OPERATION_MODE: '< GET OPERATION_MODE >',
  SET_OPERATION_MODE: '< SET OPERATION_MODE {val} >', // AUTO, MANUAL, FIFO, HANDSFREE
  GET_INTERRUPT_MODE: '< GET INTERRUPT_MODE >',
  SET_INTERRUPT_MODE: '< SET INTERRUPT_MODE {val} >', // NOT_ALLOWED, HIGHER_PRIORITY, EQUAL_AND_HIGHER_PRIORITY

  // Limits
  GET_MAX_TOTAL_SPEAKERS: '< GET MAX_TOTAL_SPEAKERS >',
  SET_MAX_TOTAL_SPEAKERS: '< SET MAX_TOTAL_SPEAKERS {val} >',
  GET_MAX_DELEGATE_SPEAKERS: '< GET MAX_DELEGATE_SPEAKERS >',
  SET_MAX_DELEGATE_SPEAKERS: '< SET MAX_DELEGATE_SPEAKERS {val} >',

  // Metering Rates
  SET_AUDIO_METER_RATE: '< SET AUDIO_METER_RATE {val} >', // 0=OFF, 100-99999ms
  SET_RF_METER_RATE: '< SET RF_METER_RATE {val} >',
};

const AUDIO_IO = {
  // Aux Input
  GET_AUX_IN_GAIN: '< GET AUX_INPUT_GAIN >',
  SET_AUX_IN_GAIN: '< SET AUX_INPUT_GAIN {val} >', // -30 to +10 dB (000-040)
  GET_AUX_IN_MUTE: '< GET AUX_INPUT_MUTE >',
  SET_AUX_IN_MUTE: '< SET AUX_INPUT_MUTE {val} >',
  GET_AUX_IN_AGC: '< GET AUX_INPUT_AGC >',
  SET_AUX_IN_AGC: '< SET AUX_INPUT_AGC {val} >',

  // Aux Output
  GET_AUX_OUT_GAIN: '< GET AUX_OUTPUT_GAIN >',
  SET_AUX_OUT_GAIN: '< SET AUX_OUTPUT_GAIN {val} >',
  GET_AUX_OUT_MUTE: '< GET AUX_OUTPUT_MUTE >',
  SET_AUX_OUT_MUTE: '< SET AUX_OUTPUT_MUTE {val} >',

  // Dante Input (Channels 1-10)
  GET_DANTE_IN_GAIN: '< GET DANTE_INPUT_GAIN {ch} >',
  SET_DANTE_IN_GAIN: '< SET DANTE_INPUT_GAIN {ch} {val} >',
  GET_DANTE_IN_MUTE: '< GET DANTE_INPUT_MUTE {ch} >',
  SET_DANTE_IN_MUTE: '< SET DANTE_INPUT_MUTE {ch} {val} >',
  GET_DANTE_IN_AGC: '< GET DANTE_INPUT_AGC {ch} >',
  SET_DANTE_IN_AGC: '< SET DANTE_INPUT_AGC {ch} {val} >',

  // Dante Output (Channels 1-10)
  GET_DANTE_OUT_GAIN: '< GET DANTE_OUTPUT_GAIN {ch} >',
  SET_DANTE_OUT_GAIN: '< SET DANTE_OUTPUT_GAIN {ch} {val} >',
  GET_DANTE_OUT_MUTE: '< GET DANTE_OUTPUT_MUTE {ch} >',
  SET_DANTE_OUT_MUTE: '< SET DANTE_OUTPUT_MUTE {ch} {val} >',
};

const DEVICE = {
  GET_MODEL: '< GET MODEL >',
  GET_SERIAL_NUM: '< GET SERIAL_NUM >',
  GET_FW_VER: '< GET FW_VER >',
  GET_DEVICE_ID: '< GET DEVICE_ID >',
  SET_DEVICE_ID: '< SET DEVICE_ID {val} >',
};

const SEAT = {
  // Volume/Gain
  GET_MIC_GAIN: '< GET {seat} MIC_GAIN >',
  SET_MIC_GAIN: '< SET {seat} MIC_GAIN {val} >',
  GET_MIC_PRIORITY: '< GET {seat} MIC_PRIORITY >',
  SET_MIC_PRIORITY: '< SET {seat} MIC_PRIORITY {val} >',
  GET_MIC_AGC: '< GET {seat} MIC_AGC >',
  SET_MIC_AGC: '< SET {seat} MIC_AGC {val} >',

  // Identification & Role
  SET_FLASH: '< SET {seat} FLASH {val} >',
  GET_ROLE: '< GET {seat} ROLE >',
  SET_ROLE: '< SET {seat} ROLE {val} >',
  GET_SEAT_NAME: '< GET {seat} SEAT_NAME >',
  SET_SEAT_NAME: '< SET {seat} SEAT_NAME {val} >', // Braces handled in helper if needed
  GET_NFC_CARD: '< GET {seat} NFC_CARD_INSERTED >',

  // Unit Control
  SET_WDU_OFF: '< SET {seat} WDU_OFF >',
  SET_WDU_LOCK_WELCOME: '< SET {seat} WDU_LOCK_WELCOME {val} >',
  SET_RETAIN_SEAT_PERSISTENCE: '< SET {seat} RETAIN_SEAT_PERSISTENCE {val} >',

  // Battery
  GET_BATT_CHARGE: '< GET {seat} BATT_CHARGE >',
  GET_BATT_RUN_TIME: '< GET {seat} BATT_RUN_TIME >',
  GET_BATT_HEALTH: '< GET {seat} BATT_HEALTH >',
  GET_BATT_CYCLE: '< GET {seat} BATT_CYCLE >',
};

const VOTING = {
  SET_START_VOTE: '< SET START_VOTE {config} >',
  SET_COMPLETE_VOTE: '< SET COMPLETE_VOTE {val} >',
  SET_PAUSE_VOTE: '< SET PAUSE_VOTE {val} >',
  SET_RESUME_VOTE: '< SET RESUME_VOTE {val} >',
  SET_CANCEL_VOTE: '< SET CANCEL_VOTE {val} >',
  GET_VOTING_STATE: '< GET VOTING_STATE >',
  GET_FINAL_VOTING_RESULT: '< GET 0 FINAL_VOTING_RESULT >',
  GET_INTERIM_VOTING_RESULT: '< GET 0 INTERIM_VOTING_RESULT >',
  GET_SHARE_VOTING_RESULTS: '< GET SHARE_VOTING_RESULTS >',
  SET_SHARE_VOTING_RESULTS: '< SET SHARE_VOTING_RESULTS {val} >',
};

// ─── Helpers ───────────────────────────────────────────────────

function format(template, vars = {}) {
  let cmd = template;
  if (vars.seat !== undefined) cmd = cmd.replace('{seat}', vars.seat);
  if (vars.val !== undefined) cmd = cmd.replace('{val}', vars.val);
  if (vars.config !== undefined) cmd = cmd.replace('{config}', vars.config);
  if (vars.ch !== undefined) cmd = cmd.replace('{ch}', vars.ch);
  return cmd;
}

function padNum(val, len) {
  return String(val).padStart(len, '0');
}

// MXCW Volume/Gain offset: 30
function dbToProtocol(db) {
  return padNum(Math.max(0, Math.min(255, db + 30)), 3);
}

function protocolToDb(val) {
  return parseInt(val) - 30;
}

function parse(msg) {
  const trimmed = msg.trim();
  if (trimmed === '< REP ERR >') return { type: 'ERROR', raw: trimmed };

  // REP cases
  // 1. Seat-based: < REP 1 MIC_STATUS ON >
  const seatRepMatch = trimmed.match(/^< REP (\d+) ([A-Z_]+) (.*) >$/);
  if (seatRepMatch) {
    let value = seatRepMatch[3].trim();
    if (value.startsWith('{') && value.endsWith('}')) {
      value = value.substring(1, value.length - 1);
    }
    return {
      type: 'REP',
      seat: parseInt(seatRepMatch[1]),
      param: seatRepMatch[2],
      value: value,
      raw: trimmed
    };
  }

  // 2. Global: < REP GLOBAL_MUTE ON >
  const globalRepMatch = trimmed.match(/^< REP ([A-Z_]+) (.*) >$/);
  if (globalRepMatch) {
    return {
      type: 'REP',
      seat: null,
      param: globalRepMatch[1],
      value: globalRepMatch[2].trim(),
      raw: trimmed
    };
  }

  // 3. Audio Sample: < AUDIO_SAMPLE ... >
  if (trimmed.startsWith('< AUDIO_SAMPLE')) {
    return { type: 'AUDIO_SAMPLE', raw: trimmed };
  }

  return { type: 'UNKNOWN', raw: trimmed };
}

module.exports = {
  CONFERENCE,
  SEAT,
  VOTING,
  AUDIO_IO,
  DEVICE,
  format,
  parse,
  padNum,
  dbToProtocol,
  protocolToDb
};
