const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const apiRouter = require('./api');
const ShureClient = require('./shure-client');
const cmds = require('./shure-commands');
const { spawn } = require('child_process');

const app = express();
const server = http.createServer(app);

// Start Mock Device Automatically
const mock = spawn('node', ['server/mock-shure-device.js'], {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'inherit'
});

process.on('exit', () => mock.kill());
process.on('SIGINT', () => { mock.kill(); process.exit(); });

// Serve Frontend
app.use(express.static(path.join(__dirname, '../client/dist')));

// Swagger Config
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Cives MXCW API',
            version: '1.0.0',
            description: 'RESTful API for controlling Shure MXCW systems'
        },
    },
    apis: [path.join(__dirname, 'api.js')],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/swagger.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});
const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

const SHURE_HOST = process.env.SHURE_HOST || '127.0.0.1';
const SHURE_PORT = parseInt(process.env.SHURE_PORT || '2202');

const shure = new ShureClient(SHURE_HOST, SHURE_PORT);

// Delay connection slightly to allow mock device to bind port
setTimeout(() => {
    shure.connect();
}, 1000);

// Global Error Handler for Shure Client (for logging, logic is in client)
shure.on('error', (err) => {
    if (err.code !== 'ECONNREFUSED') {
        console.error('⚠️ Shure Client Error:', err.message);
    }
});

// Routes
app.use('/api', apiRouter(shure, cmds));

shure.on('connected', () => {
    console.log('Shure MXCWAPT connected');
    io.emit('status', { connected: true });
});

shure.on('disconnected', () => {
    console.log('Shure MXCWAPT disconnected');
    io.emit('status', { connected: false });
});

shure.on('message', (msg) => {
    // Simple console log for visibility during dev
    console.log('←', msg);
    const parsed = cmds.parse(msg);
    io.emit('device-update', parsed);
});

io.on('connection', (socket) => {
    console.log('Client connected');

    socket.on('command', (data) => {
        let commandString;

        if (data.raw) {
            commandString = data.raw;
        } else if (data.template) {
            const parts = data.template.split('.');
            let tmpl;
            if (parts.length === 2) {
                tmpl = cmds[parts[0]] && cmds[parts[0]][parts[1]];
            }
            if (tmpl) {
                const vars = data.vars || {};
                // Default to TRUE for action-style setters if no val provided
                if (data.template.includes('SET_') && vars.val === undefined) {
                    vars.val = 'TRUE';
                }
                commandString = cmds.format(tmpl, vars);
            }
        }

        if (commandString) {
            console.log('→', commandString);
            shure.sendCommand(commandString);
        }
    });

    // Batch refresh for a specific seat
    socket.on('refresh-seat', (seat) => {
        const queries = [
            'MIC_STATUS', 'REQUEST_LIST_STATUS', 'SPEAK_LIST_STATUS', 'UNIT_AVAILABLE',
            'MIC_GAIN', 'MIC_PRIORITY', 'MIC_AGC', 'ROLE', 'SEAT_NAME',
            'BATT_CHARGE', 'BATT_RUN_TIME'
        ];
        queries.forEach(param => {
            shure.sendCommand(`< GET ${seat} ${param} >`);
        });
    });

    // Global settings refresh
    socket.on('refresh-global', () => {
        const queries = ['GLOBAL_MUTE', 'OPERATION_MODE', 'VOTING_STATE', 'MAX_TOTAL_SPEAKERS'];
        queries.forEach(param => {
            shure.sendCommand(`< GET ${param} >`);
        });
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Cives MXCW Backend on http://localhost:${PORT}`);
});
