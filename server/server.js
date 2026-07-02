const express = require('express');
const http = require('http');
const path = require('path');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});
app.use(express.json());

app.get('/health', (req, res) => res.json({ ok: true }));

// Serve built React frontend in production
const distPath = path.join(__dirname, '../client/dist');
app.use(express.static(distPath));

// username (lowercase) -> { ws, username, status: 'online'|'busy' }
const users = new Map();

function send(ws, type, payload) {
  if (ws && ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify({ type, ...payload }));
  }
}

function publicUser(u) {
  return { username: u.username, status: u.status };
}

function broadcastDirectory() {
  const list = [...users.values()].map(publicUser);
  for (const u of users.values()) {
    send(u.ws, 'directory', { users: list.filter(x => x.username !== u.username) });
  }
}

wss.on('connection', (ws) => {
  let me = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    switch (msg.type) {
      case 'register': {
        const username = String(msg.username || '').trim().toLowerCase();
        if (!/^[a-z0-9_]{3,20}$/.test(username)) {
          return send(ws, 'register-error', { reason: 'Username must be 3-20 chars: letters, numbers, underscore.' });
        }
        if (users.has(username)) {
          return send(ws, 'register-error', { reason: 'That username is already connected.' });
        }
        me = { ws, username, status: 'online' };
        users.set(username, me);
        send(ws, 'registered', { username });
        broadcastDirectory();
        break;
      }

      case 'search': {
        const q = String(msg.query || '').trim().toLowerCase();
        const results = [...users.values()]
          .filter(u => u.username !== (me && me.username) && u.username.includes(q))
          .map(publicUser)
          .slice(0, 10);
        send(ws, 'search-results', { query: msg.query, results });
        break;
      }

      case 'call-request': {
        if (!me) return;
        const target = users.get(String(msg.to || '').toLowerCase());
        if (!target) {
          return send(ws, 'call-error', { reason: `${msg.to} is not online right now.` });
        }
        if (target.status === 'busy') {
          return send(ws, 'call-error', { reason: `${msg.to} is already on a call.` });
        }
        send(target.ws, 'incoming-call', { from: me.username });
        send(ws, 'call-pending', { to: target.username });
        break;
      }

      case 'call-response': {
        if (!me) return;
        const caller = users.get(String(msg.to || '').toLowerCase());
        if (!caller) return;
        if (msg.accept) {
          me.status = 'busy';
          caller.status = 'busy';
          send(caller.ws, 'call-accepted', { by: me.username });
          send(ws, 'call-accepted', { by: caller.username });
          broadcastDirectory();
        } else {
          send(caller.ws, 'call-declined', { by: me.username });
        }
        break;
      }

      case 'offer':
      case 'answer':
      case 'ice-candidate': {
        if (!me) return;
        const peer = users.get(String(msg.to || '').toLowerCase());
        if (!peer) return;
        send(peer.ws, msg.type, { from: me.username, data: msg.data });
        break;
      }

      case 'hang-up': {
        if (!me) return;
        me.status = 'online';
        const peer = users.get(String(msg.to || '').toLowerCase());
        if (peer) {
          peer.status = 'online';
          send(peer.ws, 'hang-up', { from: me.username });
        }
        broadcastDirectory();
        break;
      }

      case 'chat-message': {
        if (!me) return;
        const target = users.get(String(msg.to || '').toLowerCase());
        if (!target) return;
        const text = String(msg.text || '').trim();
        if (!text || text.length > 2000) return;
        send(target.ws, 'incoming-chat', {
          from: me.username,
          text,
          ts: Date.now(),
        });
        break;
      }
    }
  });

  ws.on('close', () => {
    if (me) {
      users.delete(me.username);
      broadcastDirectory();
    }
  });
});

// Fallback: serve index.html for all other routes (SPA)
app.use((req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));
