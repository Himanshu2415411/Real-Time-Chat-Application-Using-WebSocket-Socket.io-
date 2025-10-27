const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');

const app = express();
app.use(cors()); // Use cors middleware

const server = http.createServer(app);

// Initialize Socket.io
// We allow connections from our future React app (running on port 5173)
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for simplicity. For production, restrict this.
    methods: ["GET", "POST"]
  }
});

const PORT = 4000;

// This runs when a new user connects to our server
io.on('connection', (socket) => {
  console.log(`A user connected with ID: ${socket.id}`);

  // Listen for a 'chat message' event from a client
  socket.on('chat message', (msg) => {
    console.log('message: ' + msg.text);
    
    // Broadcast the received message to ALL connected clients
    io.emit('chat message', msg);
  });

  // This runs when a user disconnects
  socket.on('disconnect', () => {
    console.log(`User with ID: ${socket.id} disconnected`);
  });
});

// A simple test route
app.get('/', (req, res) => {
  res.send('Socket.io server is running!');
});

server.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});