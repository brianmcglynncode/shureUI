const net = require('net');
const EventEmitter = require('events');

class ShureClient extends EventEmitter {
    constructor(host, port = 2202) {
        super();
        this.host = host;
        this.port = port;
        this.client = new net.Socket();
        this.buffer = '';

        this.client.on('data', (data) => {
            this.buffer += data.toString();
            this.processBuffer();
        });

        this.client.on('close', () => {
            console.log('Connection closed');
            this.emit('disconnected');
        });

        this.client.on('error', (err) => {
            console.error('Connection error: ' + err.message);
            this.emit('error', err);
        });

        // Professional State Mirror
        this.state = {
            seats: {},
            conference: {
                globalMute: 'OFF',
                operationMode: 'AUTO',
                interruptMode: 'NOT_ALLOWED',
                maxTotalSpeakers: 4,
                maxDelegateSpeakers: 4,
                loudspeakerVolume: '030'
            },
            meeting: {
                votingState: 'INACTIVE',
                results: null
            },
            audio: {
                danteIn: {}, // 1-10
                danteOut: {}, // 1-10
                auxIn: { gain: '030', mute: 'OFF', agc: 'OFF' },
                auxOut: { gain: '030', mute: 'OFF' }
            },
            device: {
                model: 'UNKNOWN',
                serial: 'UNKNOWN',
                fwVer: 'UNKNOWN',
                deviceId: 'UNKNOWN'
            }
        };

        // Initialize seats 1-10
        for (let i = 1; i <= 10; i++) {
            this.state.seats[i] = {
                seat: i,
                micStatus: 'OFF',
                requestStatus: 'NOT_IN_LIST',
                speakStatus: 'NOT_IN_LIST',
                available: 'AVAILABLE',
                gain: '030',
                priority: '1',
                role: 'DELEGATE',
                name: `Seat ${i}`,
                battery: { charge: 85, runtime: 420, cycle: 0, health: 100 },
                flash: 'OFF',
                nfc: 'UNKNOWN'
            };
        }

        // Initialize Dante Channels
        for (let i = 1; i <= 10; i++) {
            this.state.audio.danteIn[i] = { gain: '030', mute: 'OFF', agc: 'OFF' };
            this.state.audio.danteOut[i] = { gain: '030', mute: 'OFF' };
        }

        // Listen for parsed messages to update state
        this.on('message', (msg) => {
            this.updateStateFromMessage(msg);
        });
    }

    updateStateFromMessage(msg) {
        const parts = msg.replace(/[<>]/g, '').trim().split(/\s+/);
        if (parts[0] !== 'REP') return;

        // Seat-based: REP {id} {PARAM} {VAL}
        const seatId = parseInt(parts[1]);
        if (!isNaN(seatId)) {
            const param = parts[2];
            let val = parts.slice(3).join(' ');
            if (val.startsWith('{') && val.endsWith('}')) val = val.substring(1, val.length - 1);

            if (!this.state.seats[seatId]) this.state.seats[seatId] = { seat: seatId, battery: {} };
            const seat = this.state.seats[seatId];

            switch (param) {
                // ... existing cases ...
                case 'MIC_STATUS': seat.micStatus = val; break;
                case 'REQUEST_LIST_STATUS': seat.requestStatus = val; break;
                case 'SPEAK_LIST_STATUS': seat.speakStatus = val; break;
                case 'UNIT_AVAILABLE': seat.available = val; break;
                case 'MIC_GAIN': seat.gain = val; break;
                case 'MIC_PRIORITY': seat.priority = val; break;
                case 'ROLE': seat.role = val; break;
                case 'SEAT_NAME': seat.name = val; break;
                case 'FLASH': seat.flash = val; break;

                // New Seat Params
                case 'BATT_CHARGE': seat.battery.charge = parseInt(val); break;
                case 'BATT_RUN_TIME': seat.battery.runtime = parseInt(val); break;
                case 'BATT_CYCLE': seat.battery.cycle = parseInt(val); break;
                case 'BATT_HEALTH': seat.battery.health = parseInt(val); break;
                case 'NFC_CARD_INSERTED': seat.nfc = val; break;
            }
        } else {
            // Global-based: REP {PARAM} {VAL} or REP {PARAM} {CH} {VAL}
            // Handling Dante which has an extra channel index
            if (parts[1].startsWith('DANTE_')) {
                const param = parts[1];
                const ch = parseInt(parts[2]);
                const val = parts[3];

                if (param.startsWith('DANTE_INPUT_')) {
                    const field = param.replace('DANTE_INPUT_', '').toLowerCase(); // gain, mute, agc
                    if (this.state.audio.danteIn[ch]) this.state.audio.danteIn[ch][field] = val;
                } else if (param.startsWith('DANTE_OUTPUT_')) {
                    const field = param.replace('DANTE_OUTPUT_', '').toLowerCase();
                    if (this.state.audio.danteOut[ch]) this.state.audio.danteOut[ch][field] = val;
                }
                return;
            }

            // Handling Aux which matches standard pattern
            if (parts[1].startsWith('AUX_')) {
                const param = parts[1];
                const val = parts[2];
                if (param.startsWith('AUX_INPUT_')) {
                    const field = param.replace('AUX_INPUT_', '').toLowerCase();
                    this.state.audio.auxIn[field] = val;
                } else if (param.startsWith('AUX_OUTPUT_')) {
                    const field = param.replace('AUX_OUTPUT_', '').toLowerCase();
                    this.state.audio.auxOut[field] = val;
                }
                return;
            }

            const param = parts[1];
            let val = parts.slice(2).join(' '); // Join generic rest
            if (val.startsWith('{') && val.endsWith('}')) val = val.substring(1, val.length - 1);

            switch (param) {
                case 'GLOBAL_MUTE': this.state.conference.globalMute = val; break;
                case 'OPERATION_MODE': this.state.conference.operationMode = val; break;
                case 'INTERRUPT_MODE': this.state.conference.interruptMode = val; break;
                case 'MAX_TOTAL_SPEAKERS': this.state.conference.maxTotalSpeakers = parseInt(val); break;
                case 'MAX_DELEGATE_SPEAKERS': this.state.conference.maxDelegateSpeakers = parseInt(val); break;
                case 'LOUDSPEAKER_VOLUME': this.state.conference.loudspeakerVolume = val; break;
                case 'VOTING_STATE': this.state.meeting.votingState = val; break;
                // Device Info
                case 'MODEL': this.state.device.model = val; break;
                case 'SERIAL_NUM': this.state.device.serial = val; break;
                case 'FW_VER': this.state.device.fwVer = val; break;
                case 'DEVICE_ID': this.state.device.deviceId = val; break;
            }
        }
    }

    connect() {
        console.log(`Connecting to Shure at ${this.host}:${this.port}...`);
        this.client.connect(this.port, this.host, () => {
            console.log('Connected to ' + this.host + ':' + this.port);
            this.emit('connected');
        });

        // Add one-time error/close handlers for reconnection if not already set
        if (!this.reconnectHandlerSet) {
            this.client.on('error', () => this.scheduleReconnect());
            this.client.on('close', () => this.scheduleReconnect());
            this.reconnectHandlerSet = true;
        }
    }

    scheduleReconnect() {
        if (this.reconnectTimer) return;
        console.log('Scheduling reconnect in 2s...');
        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            this.connect();
        }, 2000);
    }

    disconnect() {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        this.client.destroy();
    }

    sendCommand(cmd) {
        if (this.client.writable) {
            this.client.write(cmd + '\r\n'); // Shure commands often need <CR><LF> or just <CR>
        } else {
            console.error('Socket not writable: ' + cmd);
        }
    }

    processBuffer() {
        // Process messages delimited by angle brackets <...>
        let startIndex = this.buffer.indexOf('<');
        let endIndex = this.buffer.indexOf('>');

        while (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
            const message = this.buffer.substring(startIndex, endIndex + 1);
            this.emit('message', message);

            // Remove processed message from buffer
            this.buffer = this.buffer.substring(endIndex + 1);

            // Look for next message
            startIndex = this.buffer.indexOf('<');
            endIndex = this.buffer.indexOf('>');
        }
    }
}

module.exports = ShureClient;
