const express = require('express');
const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Seat:
 *       type: object
/**
 * @swagger
 * components:
 *   schemas:
 *     Seat:
 *       type: object
 *       properties:
 *         seat:
 *           type: integer
 *         name:
 *           type: string
 *         micStatus:
 *           type: string
 *           enum: [ON, OFF]
 *         role:
 *           type: string
 *         battery:
 *           type: object
 *           properties:
 *             charge:
 *               type: integer
 *             runtime:
 *               type: integer
 *             health:
 *               type: integer
 *             cycle:
 *               type: integer
 *     DanteChannel:
 *       type: object
 *       properties:
 *         gain:
 *           type: string
 *         mute:
 *           type: string
 *         agc:
 *           type: string
 *     DeviceInfo:
 *       type: object
 *       properties:
 *         model:
 *           type: string
 *         serial:
 *           type: string
 *         fwVer:
 *           type: string
 *         deviceId:
 *           type: string
 */

/**
 * @swagger
 * /api/seats:
 *   get:
 *     summary: Get live status of all seats
 *     tags: [Seats]
 *     responses:
 *       200:
 *         description: A list of all 10 seats with full metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Seat'
 */

/**
 * @swagger
 * /api/seats/{id}:
 *   get:
 *     summary: Get detailed status for a specific seat
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Full seat metadata
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Seat'
 */

/**
 * @swagger
 * /api/seats/{id}/mic:
 *   post:
 *     summary: Set microphone status for a seat
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ON, OFF]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/seats/{id}/gain:
 *   post:
 *     summary: Set mic gain for a seat
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               val:
 *                 type: string
 *                 description: "000-040 (Actual dB = val - 30)"
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/seats/{id}/priority:
 *   post:
 *     summary: Set mic priority for a seat
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               val:
 *                 type: string
 *                 description: "Priority level (1=Lowest, higher value = higher priority)"
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/seats/{id}/role:
 *   post:
 *     summary: Set role for a seat
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [DELEGATE, CHAIRMAN, LISTENER, AMBIENT]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/seats/{id}/name:
 *   post:
 *     summary: Set name for a seat
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/seats/{id}/flash:
 *   post:
 *     summary: Set identification flash for a seat
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ON, OFF]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/seats/{id}/release:
 *   post:
 *     summary: Release speak for a seat
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/conference:
 *   get:
 *     summary: Get global conference status
 *     tags: [Conference]
 *     responses:
 *       200:
 *         description: Global mute, mode, and limits
 */

/**
 * @swagger
 * /api/conference/mute:
 *   post:
 *     summary: Set global mute
 *     tags: [Conference]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ON, OFF]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/conference/mode:
 *   post:
 *     summary: Set active conference operation mode
 *     tags: [Conference]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               mode:
 *                 type: string
 *                 enum: [AUTO, MANUAL, FIFO, HANDSFREE]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/conference/interrupt:
 *   post:
 *     summary: Set microphone interrupt mode
 *     tags: [Conference]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               mode:
 *                 type: string
 *                 enum: [NOT_ALLOWED, HIGHER_PRIORITY, EQUAL_AND_HIGHER_PRIORITY]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/conference/limits:
 *   post:
 *     summary: Set speaker limits
 *     tags: [Conference]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               maxTotal:
 *                 type: integer
 *               maxDelegate:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/conference/clear-requests:
 *   post:
 *     summary: Clear all pending speech requests
 *     tags: [Conference]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/voting/start:
 *   post:
 *     summary: Start a voting session
 *     tags: [Voting]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               config:
 *                 type: string
 *                 example: "01"
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/voting/stop:
 *   post:
 *     summary: Complete the current voting session
 *     tags: [Voting]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/device:
 *   get:
 *     summary: Get device information
 *     tags: [Device]
 *     responses:
 *       200:
 *         description: Model, Serial, Firmware
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeviceInfo'
 */

/**
 * @swagger
 * /api/audio/dante/input/{ch}:
 *   get:
 *     summary: Get Dante input channel status
 *     tags: [Audio]
 *     parameters:
 *       - in: path
 *         name: ch
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 10
 *     responses:
 *       200:
 *         description: Channel status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DanteChannel'
 *   post:
 *     summary: Set Dante input channel parameters
 *     tags: [Audio]
 *     parameters:
 *       - in: path
 *         name: ch
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               gain:
 *                 type: string
 *               mute:
 *                 type: string
 *                 enum: [ON, OFF]
 *               agc:
 *                 type: string
 *                 enum: [ON, OFF]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/audio/aux/input:
 *   get:
 *     summary: Get Aux input status
 *     tags: [Audio]
 *     responses:
 *       200:
 *         description: Aux status
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DanteChannel'
 */

/**
 * @swagger
 * /api/seats/{id}/advanced:
 *   post:
 *     summary: Advanced seat controls (Lock, Reboot)
 *     tags: [Seats]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [WDU_OFF, LOCK_WELCOME, UNLOCK_WELCOME]
 *     responses:
 *       200:
 *         description: Command sent
 */

/**
 * @swagger
 * /api/voting:
 *   get:
 *     summary: Get active voting state
 *     tags: [Voting]
 *     responses:
 *       200:
 *         description: Returns INACTIVE, ACTIVE, or COMPLETE
 */

module.exports = (shure, cmds) => {

    router.get('/seats', (req, res) => {
        // Return instant snapshot from mirror
        res.json(Object.values(shure.state.seats));
    });

    router.get('/seats/:id', (req, res) => {
        const { id } = req.params;
        const seat = shure.state.seats[id];
        if (!seat) return res.status(404).json({ error: "Seat not found" });
        res.json(seat);
    });

    router.post('/seats/:id/mic', (req, res) => {
        const { id } = req.params;
        const { status } = req.body;
        const cmd = cmds.format(cmds.CONFERENCE.SET_MIC_STATUS, { seat: id, val: status });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/seats/:id/gain', (req, res) => {
        const { id } = req.params;
        const { val } = req.body;
        const cmd = cmds.format(cmds.SEAT.SET_MIC_GAIN, { seat: id, val });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/seats/:id/priority', (req, res) => {
        const { id } = req.params;
        const { val } = req.body;
        const cmd = cmds.format(cmds.SEAT.SET_MIC_PRIORITY, { seat: id, val });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/seats/:id/role', (req, res) => {
        const { id } = req.params;
        const { role } = req.body;
        const cmd = cmds.format(cmds.SEAT.SET_ROLE, { seat: id, val: role });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/seats/:id/name', (req, res) => {
        const { id } = req.params;
        const { name } = req.body;
        // Handle name formatting with double braces for TPCI if needed
        const cmd = cmds.format(cmds.SEAT.SET_SEAT_NAME, { seat: id, val: name });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/seats/:id/flash', (req, res) => {
        const { id } = req.params;
        const { status } = req.body;
        const cmd = cmds.format(cmds.SEAT.SET_FLASH, { seat: id, val: status });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/seats/:id/release', (req, res) => {
        const { id } = req.params;
        const cmd = cmds.format(cmds.CONFERENCE.SET_SPEAK_RELEASE, { seat: id });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/conference/mute', (req, res) => {
        const { status } = req.body;
        const cmd = cmds.format(cmds.CONFERENCE.SET_GLOBAL_MUTE, { val: status });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.get('/conference', (req, res) => {
        res.json(shure.state.conference);
    });

    router.post('/conference/next-speaker', (req, res) => {
        const cmd = cmds.format(cmds.CONFERENCE.SET_NEXT_MIC_ON, { val: 'ON' });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/conference/panic-mute', (req, res) => {
        const cmd = cmds.format(cmds.CONFERENCE.SET_ALL_DELEGATE_MIC_OFF, { val: 'ON' });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/conference/mode', (req, res) => {
        const { mode } = req.body;
        const cmd = cmds.format(cmds.CONFERENCE.SET_OPERATION_MODE, { val: mode });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/conference/interrupt', (req, res) => {
        const { mode } = req.body;
        const cmd = cmds.format(cmds.CONFERENCE.SET_INTERRUPT_MODE, { val: mode });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/conference/limits', (req, res) => {
        const { maxTotal, maxDelegate } = req.body;
        if (maxTotal !== undefined) {
            shure.sendCommand(cmds.format(cmds.CONFERENCE.SET_MAX_TOTAL_SPEAKERS, { val: maxTotal }));
        }
        if (maxDelegate !== undefined) {
            shure.sendCommand(cmds.format(cmds.CONFERENCE.SET_MAX_DELEGATE_SPEAKERS, { val: maxDelegate }));
        }
        res.json({ status: "success" });
    });

    router.post('/conference/clear-requests', (req, res) => {
        const cmd = cmds.format(cmds.CONFERENCE.sET_CLEAR_REQUEST_LIST, { val: 'ON' });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/voting/start', (req, res) => {
        const { config } = req.body;
        const cmd = cmds.format(cmds.VOTING.SET_START_VOTE, { config: config || '01' });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/voting/stop', (req, res) => {
        const cmd = cmds.format(cmds.VOTING.SET_COMPLETE_VOTE, { val: 'ON' });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/voting/pause', (req, res) => {
        const cmd = cmds.format(cmds.VOTING.SET_PAUSE_VOTE, { val: 'ON' });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/voting/resume', (req, res) => {
        const cmd = cmds.format(cmds.VOTING.SET_RESUME_VOTE, { val: 'ON' });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.post('/voting/cancel', (req, res) => {
        const cmd = cmds.format(cmds.VOTING.SET_CANCEL_VOTE, { val: 'ON' });
        shure.sendCommand(cmd);
        res.json({ status: "success", command: cmd });
    });

    router.get('/device', (req, res) => {
        res.json(shure.state.device);
    });

    router.get('/audio/dante/input/:ch', (req, res) => {
        const ch = parseInt(req.params.ch);
        if (shure.state.audio.danteIn[ch]) {
            res.json(shure.state.audio.danteIn[ch]);
        } else {
            res.status(404).json({ error: "Channel not found" });
        }
    });

    router.post('/audio/dante/input/:ch', (req, res) => {
        const ch = req.params.ch;
        const { gain, mute, agc } = req.body;
        if (gain) shure.sendCommand(cmds.format(cmds.AUDIO_IO.SET_DANTE_IN_GAIN, { ch, val: gain }));
        if (mute) shure.sendCommand(cmds.format(cmds.AUDIO_IO.SET_DANTE_IN_MUTE, { ch, val: mute }));
        if (agc) shure.sendCommand(cmds.format(cmds.AUDIO_IO.SET_DANTE_IN_AGC, { ch, val: agc }));
        res.json({ status: "success" });
    });

    router.get('/audio/aux/input', (req, res) => {
        res.json(shure.state.audio.auxIn);
    });

    router.post('/seats/:id/advanced', (req, res) => {
        const { id } = req.params;
        const { action } = req.body;
        let cmd = '';
        if (action === 'WDU_OFF') cmd = cmds.format(cmds.SEAT.SET_WDU_OFF, { seat: id });
        if (action === 'LOCK_WELCOME') cmd = cmds.format(cmds.SEAT.SET_WDU_LOCK_WELCOME, { seat: id, val: 'ON' });
        if (action === 'UNLOCK_WELCOME') cmd = cmds.format(cmds.SEAT.SET_WDU_LOCK_WELCOME, { seat: id, val: 'OFF' });

        if (cmd) {
            shure.sendCommand(cmd);
            res.json({ status: "success", command: cmd });
        } else {
            res.status(400).json({ error: "Invalid action" });
        }
    });

    router.get('/voting', (req, res) => {
        res.json(shure.state.voting);
    });

    return router;
};
