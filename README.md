# Signal — React + WebSocket video call app

Username-based live video calling: search a username, send a call request,
the other person gets a notification with Accept/Decline. No random matching.

## Structure

    signal-react/
      server/             Express + ws signaling server (Node.js)
        server.js
        package.json
      client/             React app (Vite)
        index.html
        .env.example
        src/
          main.jsx
          App.jsx
          components/
            Login.jsx
            SearchPanel.jsx
            Directory.jsx
            UserRow.jsx
            IncomingCallToast.jsx
            StatusToast.jsx
            CallModal.jsx
          hooks/
            useSignaling.js   — owns all socket + call state, exposes actions
          lib/
            socket.js         — thin WebSocket connect/send wrapper
            webrtc.js         — RTCPeerConnection setup, offer/answer helpers
          styles/
            app.css

## Run it

Terminal 1 — signaling server:

    cd server
    npm install
    npm start          # http://localhost:3000

Terminal 2 — React app:

    cd client
    npm install
    npm run dev         # http://localhost:5173

Open http://localhost:5173 in two separate browser tabs, register a different
username in each, search for one from the other, click Call, and Accept on
the other tab.

If your server isn't on localhost:3000, copy `client/.env.example` to
`client/.env` and set `VITE_WS_URL` accordingly.

## Notes

- User registry is in-memory on the server and resets on restart.
- Uses Google's public STUN server, fine for same-network testing; add a
  TURN server (e.g. via Twilio or coturn) for reliable cross-network calls.
- Camera/mic access requires HTTPS once this isn't on localhost.
