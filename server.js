const express = require('express');
const { WebSocketServer } = require('ws');
const { v4: uuidv4 } = require('uuid');
const http = require('http');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── In-memory state ──────────────────────────────────────────────
let doadores = [];
let pacientes = [];
const rooms = {};     // roomCode -> [ws, ws]
const messages = {};  // roomCode -> [{from, text, hora}]

// ── REST API ─────────────────────────────────────────────────────
app.get('/api/doadores', (req, res) => {
  const hoje = new Date();
  const disponiveis = doadores.filter(d => {
    if (d.apto !== 'sim') return false;
    if (!d.data) return true;
    const diff = (hoje - new Date(d.data)) / (86400000);
    return diff >= 90;
  });
  res.json(disponiveis);
});

app.get('/api/pacientes', (req, res) => {
  res.json(pacientes.filter(p => p.status === 'precisa'));
});

app.post('/api/doadores', (req, res) => {
  const codigo = gerarCodigo();
  const d = { id: uuidv4(), codigo, ...req.body };
  doadores.push(d);
  res.json({ ok: true, codigo });
});

app.post('/api/pacientes', (req, res) => {
  const codigo = gerarCodigo();
  const p = { id: uuidv4(), codigo, status: 'precisa', ...req.body };
  pacientes.push(p);
  // notificar no ws quem estiver online
  broadcastAdmin({ type: 'novo_paciente', paciente: p });
  res.json({ ok: true, codigo });
});

app.delete('/api/pacientes/:id', (req, res) => {
  pacientes = pacientes.filter(p => p.id !== req.params.id);
  res.json({ ok: true });
});

// ── WebSocket chat ────────────────────────────────────────────────
wss.on('connection', (ws) => {
  ws.roomCode = null;
  ws.nick = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    // JOIN room
    if (msg.type === 'join') {
      const code = msg.code?.toUpperCase();
      if (!code) return;
      ws.roomCode = code;
      ws.nick = msg.nick || 'Anônimo';

      if (!rooms[code]) rooms[code] = [];
      if (!messages[code]) messages[code] = [];

      // Não duplicar
      rooms[code] = rooms[code].filter(c => c !== ws);
      rooms[code].push(ws);

      // Enviar histórico
      ws.send(JSON.stringify({ type: 'history', messages: messages[code] }));

      // Avisar outros
      const hora = agora();
      const entrada = { type: 'system', text: `${ws.nick} entrou no chat`, hora };
      broadcast(code, entrada, ws);
      return;
    }

    // TEXT message
    if (msg.type === 'text' && ws.roomCode) {
      const hora = agora();
      const payload = { type: 'text', from: ws.nick, text: msg.text, hora };
      messages[ws.roomCode].push(payload);
      // Enviar para todos na sala incluindo remetente
      broadcast(ws.roomCode, payload, null);
      return;
    }

    // TYPING indicator
    if (msg.type === 'typing' && ws.roomCode) {
      broadcast(ws.roomCode, { type: 'typing', nick: ws.nick }, ws);
      return;
    }
  });

  ws.on('close', () => {
    if (ws.roomCode && rooms[ws.roomCode]) {
      rooms[ws.roomCode] = rooms[ws.roomCode].filter(c => c !== ws);
      const hora = agora();
      broadcast(ws.roomCode, { type: 'system', text: `${ws.nick || 'Alguém'} saiu`, hora }, null);
    }
  });
});

function broadcast(code, payload, except) {
  const clients = rooms[code] || [];
  clients.forEach(c => {
    if (c !== except && c.readyState === 1) {
      c.send(JSON.stringify(payload));
    }
  });
}

function broadcastAdmin(payload) {
  wss.clients.forEach(c => {
    if (c.readyState === 1) c.send(JSON.stringify(payload));
  });
}

function gerarCodigo() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 6; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
}

function agora() {
  return new Date().toLocaleTimeString('pt-br', { hour: '2-digit', minute: '2-digit' });
}

// SPA fallback
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`✅ Servidor rodando em http://localhost:${PORT}`));
