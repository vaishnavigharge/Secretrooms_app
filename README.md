# 🔐 SecretChat — Private Room Chat App

Real-time secret chat with unique room codes. No account needed!

---

## 📁 Project Structure

```
secret-chat/
├── server.js          ← Main backend (Node.js + Socket.io)
├── package.json       ← Dependencies
├── README.md          ← This file
└── public/
    ├── index.html     ← Home page (Create/Join room)
    ├── chat.html      ← Chat page
    ├── css/
    │   └── style.css  ← All styles
    └── js/
        ├── home.js    ← Home page logic
        └── chat.js    ← Chat page logic
```

---

## 🚀 Step-by-Step Setup in VS Code

### Step 1: Install Node.js
- Go to https://nodejs.org
- Download **LTS version** and install it
- To verify: open terminal → type `node --version`

### Step 2: Open Project in VS Code
1. Extract/copy the `secret-chat` folder anywhere (e.g. Desktop)
2. Open VS Code
3. File → Open Folder → select `secret-chat`

### Step 3: Open Terminal in VS Code
- Press `Ctrl + ~` (backtick) OR
- Go to Terminal → New Terminal

### Step 4: Install Dependencies
Type this in the terminal and press Enter:
```
npm install
```
Wait for it to finish (downloads express & socket.io)

### Step 5: Start the Server
```
node server.js
```
You should see:
```
🔐 Secret Chat running at http://localhost:3000
```

### Step 6: Open in Browser
- Open Chrome/Edge/Firefox
- Go to: **http://localhost:3000**
- You'll see the Secret Chat home page! ✅

---

## 👥 How to Use

### To create a room:
1. Enter your name
2. Click "Create Secret Room"
3. A **6-letter code** appears (e.g. `AB3X7K`)
4. Share this code with friends!

### For friends to join:
1. Open **http://YOUR_IP:3000** (see below for sharing)
2. Click "Join Room" tab
3. Enter their name + your 6-letter code
4. Click Join → they're in! 🎉

---

## 🌐 Share with Friends on Same WiFi

1. Find your computer's local IP:
   - Windows: Run `ipconfig` in terminal → look for `IPv4 Address`
   - Mac/Linux: Run `ifconfig` → look for `inet`
2. Tell friends to open: `http://192.168.X.X:3000`
   (replace with your actual IP)

---

## 🌍 Deploy Online (So Anyone Can Access)

### Option A: Railway (Free)
1. Go to https://railway.app
2. Connect your GitHub and push this project
3. Railway auto-deploys and gives you a public URL!

### Option B: Render (Free)
1. Go to https://render.com
2. New Web Service → connect GitHub repo
3. Set Start Command: `node server.js`

### Option C: Local Tunnel (Quick test)
```
npx localtunnel --port 3000
```
Gives a temporary public URL instantly!

---

## 🔒 Features
- ✅ Unique 6-character room codes
- ✅ Wrong code = can't join
- ✅ Real-time messaging (Socket.io)
- ✅ Typing indicators
- ✅ Online user list
- ✅ Auto-delete empty rooms
- ✅ No account / no login needed
- ✅ Message history for new joiners
- ✅ Mobile responsive

---

## 🛠 For Development (Auto-restart on changes)
```
npm run dev
```
(Uses nodemon — auto-restarts when you edit files)
