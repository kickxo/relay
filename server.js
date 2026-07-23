// const express = require('express');
// const { createServer } = require('http');
// const { WebSocketServer } = require('ws');
// const path = require('path');

// const app = express();
// const server = createServer(app);

// // Render स्वचालित रूप से PORT चुनता है
// const PORT = process.env.PORT || 8000;

// // 'public' फोल्डर से index.html सर्व करें
// app.use(express.static(path.join(__dirname, 'public')));

// // Root route पर index.html भेजें
// app.get('/', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'index.html'));
// });

// // HTTP server के ऊपर WebSocket अटैच करें
// const wss = new WebSocketServer({ server });

// let clients = { host: null, controller: null };

// wss.on('connection', (ws) => {
//   let role = null;

//   ws.on('message', (message) => {
//     const msgStr = message.toString().trim();

//     // Handshake
//     if (!role) {
//       if (msgStr === 'host' || msgStr === 'controller') {
//         role = msgStr;
//         clients[role] = ws;
//         console.log(`[+] ${role} connected`);
//       }
//       return;
//     }

//     // Traffic Relay
//     const targetRole = role === 'host' ? 'controller' : 'host';
//     const targetWs = clients[targetRole];

//     if (targetWs && targetWs.readyState === 1) { // 1 = OPEN
//       targetWs.send(message);
//     }
//   });

//   ws.on('close', () => {
//     if (role && clients[role] === ws) {
//       clients[role] = null;
//       console.log(`[-] ${role} disconnected`);
//     }
//   });
// });

// server.listen(PORT, () => {
//   console.log(`Server listening on port ${PORT}`);
// });











const express = require('express');
const { createServer } = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');
const fs = require('fs');

const app = express();
const server = createServer(app);

const PORT = process.env.PORT || 8000;

// Serve public directory
app.use(express.static(path.join(__dirname, 'public')));

// Root HTTP route to serve index.html
app.get('/', (req, res) => {
  const publicIndexPath = path.join(__dirname, 'public', 'index.html');
  const rootIndexPath = path.join(__dirname, 'index.html');

  if (fs.existsSync(publicIndexPath)) {
    res.sendFile(publicIndexPath);
  } else if (fs.existsSync(rootIndexPath)) {
    res.sendFile(rootIndexPath);
  } else {
    res.status(404).send('<h1>index.html not found in repository root or public/ directory</h1>');
  }
});

// WebSocket Server
const wss = new WebSocketServer({ server });

let clients = { host: null, controller: null };

wss.on('connection', (ws) => {
  let role = null;

  ws.on('message', (message) => {
    const msgStr = message.toString().trim();

    if (!role) {
      if (msgStr === 'host' || msgStr === 'controller') {
        role = msgStr;
        clients[role] = ws;
        console.log(`[+] Registered as ${role}`);
      }
      return;
    }

    const targetRole = role === 'host' ? 'controller' : 'host';
    const targetWs = clients[targetRole];

    if (targetWs && targetWs.readyState === 1) {
      targetWs.send(message);
    }
  });

  ws.on('close', () => {
    if (role && clients[role] === ws) {
      clients[role] = null;
      console.log(`[-] ${role} disconnected`);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server live on port ${PORT}`);
});
