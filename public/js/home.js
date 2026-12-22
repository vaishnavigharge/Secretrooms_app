
// ===== HOME PAGE JS =====

const socket = io();

// Generate particles
(function createParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 25; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      animation-duration:${Math.random()*15+10}s;
      animation-delay:${Math.random()*10}s;
      background:${Math.random()>0.5?'#6C63FF':'#00f5ff'};
    `;
    container.appendChild(p);
  }
})();

// Tab switching
function switchTab(tab) {
  document.getElementById('tabCreate').classList.toggle('active', tab === 'create');
  document.getElementById('tabJoin').classList.toggle('active', tab === 'join');
  document.getElementById('panelCreate').classList.toggle('active', tab === 'create');
  document.getElementById('panelJoin').classList.toggle('active', tab === 'join');
  hideError();
}

function showError(msg) {
  const box = document.getElementById('errorBox');
  box.textContent = '⚠️ ' + msg;
  box.classList.add('show');
}
function hideError() {
  document.getElementById('errorBox').classList.remove('show');
}

// Create Room
function createRoom() {
  const name = document.getElementById('createName').value.trim();
  if (!name) { showError('Please enter your name!'); return; }
  hideError();
  socket.emit('create-room', { username: name });
}

// Join Room
function joinRoom() {
  const name = document.getElementById('joinName').value.trim();
  const code = document.getElementById('joinCode').value.trim().toUpperCase();
  if (!name) { showError('Please enter your name!'); return; }
  if (!code || code.length !== 6) { showError('Please enter a valid 6-character room code!'); return; }
  hideError();
  socket.emit('join-room', { code, username: name });
}

// Enter key support
document.getElementById('createName').addEventListener('keydown', e => { if (e.key === 'Enter') createRoom(); });
document.getElementById('joinName').addEventListener('keydown', e => { if (e.key === 'Enter') joinRoom(); });
document.getElementById('joinCode').addEventListener('keydown', e => { if (e.key === 'Enter') joinRoom(); });

// Auto-uppercase join code
document.getElementById('joinCode').addEventListener('input', function() {
  this.value = this.value.toUpperCase();
});

// Socket Events
socket.on('room-created', ({ code, username }) => {
  sessionStorage.setItem('sc_room', code);
  sessionStorage.setItem('sc_user', username);
  sessionStorage.setItem('sc_isCreator', 'true');
  window.location.href = '/chat.html';
});

socket.on('room-joined', ({ code, username, messages }) => {
  sessionStorage.setItem('sc_room', code);
  sessionStorage.setItem('sc_user', username);
  sessionStorage.setItem('sc_messages', JSON.stringify(messages));
  window.location.href = '/chat.html';
});

socket.on('join-error', ({ message }) => {
  showError(message);
});
