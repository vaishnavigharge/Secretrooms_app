const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// Store rooms: { roomCode: { users: [], messages: [] } }
const rooms = {};

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Create a new room
  socket.on('create-room', ({ username }) => {
    let code;
    do { code = generateRoomCode(); } while (rooms[code]);

    rooms[code] = { users: [{ id: socket.id, username }], messages: [] };
    socket.join(code);
    socket.roomCode = code;
    socket.username = username;

    socket.emit('room-created', { code, username });
    console.log(`Room ${code} created by ${username}`);
  });

  // Join existing room
  socket.on('join-room', ({ code, username }) => {
    const room = rooms[code.toUpperCase()];
    if (!room) {
      socket.emit('join-error', { message: 'Room not found! Check your code.' });
      return;
    }
    if (room.users.length >= 10) {
      socket.emit('join-error', { message: 'Room is full (max 10 users).' });
      return;
    }

    room.users.push({ id: socket.id, username });
    socket.join(code.toUpperCase());
    socket.roomCode = code.toUpperCase();
    socket.username = username;

    // Send existing messages to new user
    socket.emit('room-joined', { code: code.toUpperCase(), username, messages: room.messages });

    // Notify others
    socket.to(code.toUpperCase()).emit('user-joined', { username, userCount: room.users.length });
    io.to(code.toUpperCase()).emit('update-users', { users: room.users.map(u => u.username), count: room.users.length });
  });

  // Send message
  socket.on('send-message', ({ message }) => {
    const code = socket.roomCode;
    if (!code || !rooms[code]) return;

    const msgObj = {
      id: Date.now(),
      username: socket.username,
      message,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    };

    rooms[code].messages.push(msgObj);
    // Keep last 100 messages
    if (rooms[code].messages.length > 100) rooms[code].messages.shift();

    io.to(code).emit('new-message', msgObj);
  });

  // Typing indicator
  socket.on('typing', () => {
    socket.to(socket.roomCode).emit('user-typing', { username: socket.username });
  });
  socket.on('stop-typing', () => {
    socket.to(socket.roomCode).emit('user-stop-typing', { username: socket.username });
  });

  // Disconnect
  socket.on('disconnect', () => {
    const code = socket.roomCode;
    if (code && rooms[code]) {
      rooms[code].users = rooms[code].users.filter(u => u.id !== socket.id);
      io.to(code).emit('user-left', { username: socket.username, userCount: rooms[code].users.length });
      io.to(code).emit('update-users', { users: rooms[code].users.map(u => u.username), count: rooms[code].users.length });

      // Delete empty rooms after 5 min
      if (rooms[code].users.length === 0) {
        setTimeout(() => {
          if (rooms[code] && rooms[code].users.length === 0) {
            delete rooms[code];
            console.log(`Room ${code} deleted (empty)`);
          }
        }, 300000);
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n🔐 Secret Chat running at http://localhost:${PORT}\n`);
});
