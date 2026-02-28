// server.js
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const cors = require('cors');

app.use(cors());
app.use(express.json());

let playerPositions = {};

// Receive positions from the Minecraft Proxy Bot
app.post('/update-positions', (req, res) => {
    playerPositions = req.body.players;
    console.log("Positions updated");
    io.emit('positionUpdate', playerPositions);
    res.sendStatus(200);
});

// Manage audio streams
io.on('connection', (socket) => {
    console.log('Player connected to web audio');
    
    socket.on('join', (gamertag) => {
        socket.gamertag = gamertag;
        console.log(`${gamertag} joined audio`);
    });

    socket.on('audioData', (data) => {
        // Broadcast audio to all connected users
        socket.broadcast.emit('audioData', {
            from: socket.gamertag,
            audio: data
        });
    });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});