// ===== CHAT PAGE JS =====

const socket = io();

// Session data
const roomCode = sessionStorage.getItem('sc_room');
const myUsername = sessionStorage.getItem('sc_user');
let typingTimer;
let isTyping = false;
let sidebarOpen = false;

// Redirect if no session
if (!roomCode || !myUsername) {
  window.location.href = '/';
}

// Init UI
document.getElementById('sidebarCode').textContent = roomCode;
document.getElementById('topbarCode').textContent = 'Room: ' + roomCode;

// Rejoin room on page load
socket.emit('join-room', { code: roomCode, username: myUsername });

// ===== ROOM EVENTS =====
socket.on('room-joined', ({ code, username, messages }) => {
  // Load history
  messages.forEach(msg => addMessage(msg, msg.username === myUsername));
  scrollToBottom();
});

socket.on('join-error', ({ message }) => {
  alert('❌ ' + message);
  window.location.href = '/';
});

socket.on('update-users', ({ users, count }) => {
  updateUsersList(users, count);
});

socket.on('user-joined', ({ username, userCount }) => {
  addSystemMessage(`${username} joined the room 🎉`);
});

socket.on('user-left', ({ username, userCount }) => {
  addSystemMessage(`${username} left the room 👋`);
});

socket.on('new-message', (msg) => {
  const isMe = msg.username === myUsername;
  addMessage(msg, isMe);
  // Hide welcome screen
  const welcome = document.getElementById('chatWelcome');
  if (welcome) welcome.remove();
  scrollToBottom();
});

// ===== TYPING =====
let typingUsers = {};
socket.on('user-typing', ({ username }) => {
  if (username === myUsername) return;
  typingUsers[username] = true;
  updateTypingIndicator();
});
socket.on('user-stop-typing', ({ username }) => {
  delete typingUsers[username];
  updateTypingIndicator();
});

function updateTypingIndicator() {
  const users = Object.keys(typingUsers);
  const el = document.getElementById('typingIndicator');
  if (users.length === 0) { el.innerHTML = ''; return; }
  const names = users.join(', ');
  el.innerHTML = `
    <div class="typing-dots"><span></span><span></span><span></span></div>
    <span>${names} ${users.length === 1 ? 'is' : 'are'} typing...</span>
  `;
}

// ===== SEND MESSAGE =====
function sendMessage() {
  const input = document.getElementById('messageInput');
  const message = input.value.trim();
  if (!message) return;

  socket.emit('send-message', { message });
  input.value = '';
  input.style.height = 'auto';

  // Stop typing
  clearTimeout(typingTimer);
  if (isTyping) { socket.emit('stop-typing'); isTyping = false; }
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function handleTyping() {
  // Auto-resize textarea
  const input = document.getElementById('messageInput');
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 120) + 'px';

  // Typing indicator
  if (!isTyping) { socket.emit('typing'); isTyping = true; }
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => {
    socket.emit('stop-typing'); isTyping = false;
  }, 1500);
}

// ===== RENDER MESSAGES =====
let lastSender = null;
let lastMsgGroup = null;

function addMessage(msg, isMe) {
  const wrap = document.getElementById('messagesWrap');
  const welcome = document.getElementById('chatWelcome');
  if (welcome) welcome.remove();

  const sameGroup = lastSender === msg.username;

  if (!sameGroup) {
    lastMsgGroup = document.createElement('div');
    lastMsgGroup.className = 'msg-group';
    wrap.appendChild(lastMsgGroup);
    lastSender = msg.username;
  }

  const row = document.createElement('div');
  row.className = 'msg-row' + (isMe ? ' me' : '');

  // Avatar (only show on first in group for others)
  const avatarHTML = !isMe
    ? `<div class="msg-avatar ${sameGroup ? 'hidden' : ''}">${getInitials(msg.username)}</div>`
    : '';

  row.innerHTML = `
    ${avatarHTML}
    <div class="msg-bubble-wrap">
      ${!isMe && !sameGroup ? `<div class="msg-sender">${escapeHTML(msg.username)}</div>` : ''}
      <div class="msg-bubble">${escapeHTML(msg.message)}</div>
      <div class="msg-time">${msg.time}</div>
    </div>
  `;

  lastMsgGroup.appendChild(row);
}

function addSystemMessage(text) {
  const wrap = document.getElementById('messagesWrap');
  const sys = document.createElement('div');
  sys.className = 'msg-system';
  sys.textContent = text;
  wrap.appendChild(sys);
  lastSender = null;
  lastMsgGroup = null;
  scrollToBottom();
}

// ===== UPDATE USERS LIST =====
function updateUsersList(users, count) {
  const list = document.getElementById('usersList');
  const countEl = document.getElementById('userCountLabel');
  const topbarNum = document.getElementById('topbarCountNum');

  list.innerHTML = '';
  countEl.textContent = `${count} online`;
  topbarNum.textContent = count;

  users.forEach(username => {
    const item = document.createElement('div');
    item.className = 'user-item';
    const isMe = username === myUsername;
    item.innerHTML = `
      <div class="user-avatar">${getInitials(username)}</div>
      <div class="user-name">${escapeHTML(username)}</div>
      ${isMe ? '<div class="user-you">you</div>' : ''}
    `;
    list.appendChild(item);
  });
}

// ===== COPY CODE =====
function copyCode() {
  navigator.clipboard.writeText(roomCode).then(() => {
    const toast = document.getElementById('copyToast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  });
}

// ===== LEAVE ROOM =====
function leaveRoom() {
  if (confirm('Leave this secret room? You can rejoin with the same code.')) {
    sessionStorage.clear();
    window.location.href = '/';
  }
}

// ===== SIDEBAR TOGGLE (mobile) =====
function toggleSidebar() {
  sidebarOpen = !sidebarOpen;
  document.getElementById('sidebar').classList.toggle('open', sidebarOpen);
}

// ===== UTILS =====
function scrollToBottom() {
  const wrap = document.getElementById('messagesWrap');
  wrap.scrollTop = wrap.scrollHeight;
}

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\n/g,'<br>');
}

// Handle page close
window.addEventListener('beforeunload', () => {
  socket.emit('stop-typing');
});
