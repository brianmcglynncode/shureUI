const net = require('net');

const PORT = 2202;
const HOST = '0.0.0.0';

// Global Conference State
let globalMute = 'OFF';
let operationMode = 'AUTO';
let votingState = 'INACTIVE';
let maxSpeakers = 4;
let loudspeakerVolume = '030';

// Global Audio/Device State
const device = {
    model: 'MXCWAPT',
    serial: '1234567890',
    fwVer: '1.0.0',
    deviceId: 'Shure-MXCW-Sim',
    auxIn: { gain: '030', mute: 'OFF', agc: 'OFF' },
    auxOut: { gain: '030', mute: 'OFF' },
    danteIn: Array(11).fill({ gain: '030', mute: 'OFF', agc: 'OFF' }), // Index 1-10
    danteOut: Array(11).fill({ gain: '030', mute: 'OFF' }) // Index 1-10
};

// Seat Database (1-10 for simulation)
const seats = {};
for (let i = 1; i <= 10; i++) {
    seats[i] = {
        MIC_STATUS: 'OFF',
        REQUEST_LIST_STATUS: 'NOT_IN_LIST',
        SPEAK_LIST_STATUS: 'NOT_IN_LIST',
        UNIT_AVAILABLE: 'AVAILABLE',
        MIC_GAIN: '030', // 0dB
        MIC_PRIORITY: '1',
        ROLE: i === 1 ? 'CHAIRMAN' : 'DELEGATE',
        SEAT_NAME: i === 1 ? 'Chairperson' : `Seat ${i}`,
        BATT_CHARGE: '085',
        BATT_RUN_TIME: '00420',
        BATT_CYCLE: '005',
        BATT_HEALTH: '100',
        FLASH: 'OFF',
        NFC_CARD_INSERTED: 'UNKNOWN'
    };
}

const server = net.createServer((socket) => {
    console.log('[MOCK] Client connected');

    socket.on('data', (data) => {
        const raw = data.toString().trim();
        const messages = raw.split(/(?<=>)\s*(?=<)/);

        messages.forEach(msg => {
            msg = msg.trim();
            if (!msg) return;
            console.log('[MOCK] ←', msg);

            const response = handleCommand(msg);
            if (response) {
                const responses = Array.isArray(response) ? response : [response];
                responses.forEach(r => {
                    console.log('[MOCK] →', r);
                    socket.write(r + '\r\n');
                });
            }
        });
    });
});

function handleCommand(msg) {
    const inner = msg.replace(/^< /, '').replace(/ >$/, '');
    const tokens = inner.split(/\s+/);
    const type = tokens[0]; // GET, SET

    // Handle Global Keys
    if (tokens[1] === 'GLOBAL_MUTE') {
        if (type === 'SET') globalMute = tokens[2];
        return `< REP GLOBAL_MUTE ${globalMute} >`;
    }
    if (tokens[1] === 'OPERATION_MODE') {
        if (type === 'SET') operationMode = tokens[2];
        return `< REP OPERATION_MODE ${operationMode} >`;
    }
    if (tokens[1] === 'VOTING_STATE') {
        return `< REP VOTING_STATE ${votingState} >`;
    }
    if (tokens[1] === 'MAX_TOTAL_SPEAKERS') {
        if (type === 'SET') maxSpeakers = parseInt(tokens[2]);
        return `< REP MAX_TOTAL_SPEAKERS ${maxSpeakers} >`;
    }
    if (tokens[1] === 'LOUDSPEAKER_VOLUME') {
        if (type === 'SET') loudspeakerVolume = tokens[2];
        return `< REP LOUDSPEAKER_VOLUME ${loudspeakerVolume} >`;
    }

    // Device Info
    if (tokens[1] === 'MODEL') return `< REP MODEL ${device.model} >`;
    if (tokens[1] === 'SERIAL_NUM') return `< REP SERIAL_NUM ${device.serial} >`;
    if (tokens[1] === 'FW_VER') return `< REP FW_VER ${device.fwVer} >`;
    if (tokens[1] === 'DEVICE_ID') {
        if (type === 'SET') device.deviceId = tokens[2];
        return `< REP DEVICE_ID {${device.deviceId}} >`;
    }

    // Aux I/O
    if (tokens[1].startsWith('AUX_INPUT_')) {
        const param = tokens[1].replace('AUX_INPUT_', '').toLowerCase(); // gain, mute, agc
        if (type === 'SET') device.auxIn[param] = tokens[2];
        return `< REP ${tokens[1]} ${device.auxIn[param]} >`;
    }
    if (tokens[1].startsWith('AUX_OUTPUT_')) {
        const param = tokens[1].replace('AUX_OUTPUT_', '').toLowerCase(); // gain, mute
        if (type === 'SET') device.auxOut[param] = tokens[2];
        return `< REP ${tokens[1]} ${device.auxOut[param]} >`;
    }

    // Dante I/O
    if (tokens[1].startsWith('DANTE_INPUT_')) {
        const param = tokens[1].replace('DANTE_INPUT_', '').toLowerCase();
        const ch = parseInt(tokens[2]);
        if (ch >= 1 && ch <= 10) {
            if (type === 'SET') device.danteIn[ch][param] = tokens[3];
            return `< REP ${tokens[1]} ${ch} ${device.danteIn[ch][param]} >`;
        }
    }
    if (tokens[1].startsWith('DANTE_OUTPUT_')) {
        const param = tokens[1].replace('DANTE_OUTPUT_', '').toLowerCase();
        const ch = parseInt(tokens[2]);
        if (ch >= 1 && ch <= 10) {
            if (type === 'SET') device.danteOut[ch][param] = tokens[3];
            return `< REP ${tokens[1]} ${ch} ${device.danteOut[ch][param]} >`;
        }
    }

    // Handle Seat-based Commands
    const seatIdx = parseInt(tokens[1]);
    if (!isNaN(seatIdx)) {
        const param = tokens[2];
        const val = tokens.slice(3).join(' ').replace(/[{}]/g, '');
        const seat = seats[seatIdx];

        if (!seat) return `< REP ${seatIdx} UNIT_AVAILABLE NOT_REGISTERED >`;

        if (type === 'GET') {
            if (seat[param] !== undefined) {
                return `< REP ${seatIdx} ${param} ${seat[param]} >`;
            }
        }

        if (type === 'SET') {
            switch (param) {
                case 'MIC_STATUS':
                    seat.MIC_STATUS = val;
                    // Side effect: update speaker list status
                    seat.SPEAK_LIST_STATUS = val === 'ON' ? 'IN_LIST' : 'NOT_IN_LIST';
                    return [
                        `< REP ${seatIdx} MIC_STATUS ${val} >`,
                        `< REP ${seatIdx} SPEAK_LIST_STATUS ${seat.SPEAK_LIST_STATUS} >`
                    ];
                case 'SPEAK_REQUEST':
                    seat.REQUEST_LIST_STATUS = 'IN_LIST';
                    return `< REP ${seatIdx} REQUEST_LIST_STATUS IN_LIST >`;
                case 'SPEAK_RELEASE':
                    seat.REQUEST_LIST_STATUS = 'NOT_IN_LIST';
                    seat.SPEAK_LIST_STATUS = 'NOT_IN_LIST';
                    seat.MIC_STATUS = 'OFF';
                    return [
                        `< REP ${seatIdx} REQUEST_LIST_STATUS NOT_IN_LIST >`,
                        `< REP ${seatIdx} SPEAK_LIST_STATUS NOT_IN_LIST >`,
                        `< REP ${seatIdx} MIC_STATUS OFF >`
                    ];
                case 'MIC_GAIN':
                    seat.MIC_GAIN = val.padStart(3, '0');
                    return `< REP ${seatIdx} MIC_GAIN ${seat.MIC_GAIN} >`;
                case 'SEAT_NAME':
                    seat.SEAT_NAME = val;
                    return `< REP ${seatIdx} SEAT_NAME {${val}} >`;
                case 'FLASH':
                    seat.FLASH = val;
                    return `< REP ${seatIdx} FLASH ${val} >`;
                default:
                    if (seat[param] !== undefined) {
                        seat[param] = val;
                        return `< REP ${seatIdx} ${param} ${val} >`;
                    }
            }
        }
    }

    // Special Global SETs
    if (tokens[1] === 'ALL_DELEGATE_MIC_OFF') {
        const reps = [];
        Object.keys(seats).forEach(id => {
            if (seats[id].ROLE === 'DELEGATE' && (seats[id].MIC_STATUS === 'ON' || seats[id].SPEAK_LIST_STATUS === 'IN_LIST')) {
                seats[id].MIC_STATUS = 'OFF';
                seats[id].SPEAK_LIST_STATUS = 'NOT_IN_LIST';
                reps.push(`< REP ${id} MIC_STATUS OFF >`);
                reps.push(`< REP ${id} SPEAK_LIST_STATUS NOT_IN_LIST >`);
            }
        });
        return reps;
    }

    if (tokens[1] === 'CLEAR_REQUEST_LIST') {
        const reps = [];
        Object.keys(seats).forEach(id => {
            if (seats[id].REQUEST_LIST_STATUS === 'IN_LIST') {
                seats[id].REQUEST_LIST_STATUS = 'NOT_IN_LIST';
                reps.push(`< REP ${id} REQUEST_LIST_STATUS NOT_IN_LIST >`);
            }
        });
        return reps;
    }

    if (tokens[1] === 'NEXT_MIC_ON') {
        // Find first in request list
        const nextId = Object.keys(seats).find(id => seats[id].REQUEST_LIST_STATUS === 'IN_LIST');
        if (nextId) {
            seats[nextId].REQUEST_LIST_STATUS = 'NOT_IN_LIST';
            seats[nextId].MIC_STATUS = 'ON';
            seats[nextId].SPEAK_LIST_STATUS = 'IN_LIST';
            return [
                `< REP ${nextId} REQUEST_LIST_STATUS NOT_IN_LIST >`,
                `< REP ${nextId} MIC_STATUS ON >`,
                `< REP ${nextId} SPEAK_LIST_STATUS IN_LIST >`
            ];
        }
        return [];
    }

    if (tokens[1] === 'START_VOTE') {
        votingState = 'ACTIVE';
        return `< REP VOTING_STATE ACTIVE >`;
    }
    if (tokens[1] === 'COMPLETE_VOTE') {
        votingState = 'COMPLETE';
        return `< REP VOTING_STATE COMPLETE >`;
    }
    if (tokens[1] === 'CANCEL_VOTE') {
        votingState = 'INACTIVE';
        return `< REP VOTING_STATE INACTIVE >`;
    }

    // Special: Seat Vote Simulation (not standard TPCI SET, but used for our UI to trigger a REP)
    if (!isNaN(seatIdx) && tokens[2] === 'CAST_VOTE') {
        return `< REP ${seatIdx} INTERIM_VOTING_SELECTION ${tokens[3]} >`;
    }

    return `< REP ERR >`;
}

server.listen(PORT, HOST, () => {
    console.log(`[MOCK] Cives MXCWAPT Simulator on ${HOST}:${PORT}`);
});
