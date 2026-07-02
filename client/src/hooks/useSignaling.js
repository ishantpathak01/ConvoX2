import { useCallback, useEffect, useRef, useState } from 'react';
import { createSocket, sendMessage } from '../lib/socket';
import {
  createPeerConnection,
  getLocalStream,
  createOffer,
  createAnswer,
  applyAnswer,
  applyIceCandidate,
  stopStream,
} from '../lib/webrtc';

export function useSignaling() {
  const wsRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteUsernameRef = useRef(null);
  const pendingOutgoingToRef = useRef(null);

  const [connected, setConnected] = useState(false);
  const [myUsername, setMyUsername] = useState(null);
  const [registerError, setRegisterError] = useState(null);
  const [directory, setDirectory] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [incomingFrom, setIncomingFrom] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  // Call state
  const [callState, setCallState] = useState('idle'); // idle | connecting | live
  const [callPeer, setCallPeer] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  // Chat state: { [username]: [{ from, text, ts, self }] }
  const [chatMessages, setChatMessages] = useState({});
  // Unread counts: { [username]: number }
  const [unreadCounts, setUnreadCounts] = useState({});
  const activeChatRef = useRef(null);

  const flashStatus = useCallback((text, ms = 2800) => {
    setStatusMessage(text);
    if (ms) setTimeout(() => setStatusMessage((cur) => (cur === text ? null : cur)), ms);
  }, []);

  // ---------------- socket lifecycle ----------------
  useEffect(() => {
    const ws = createSocket(handleMessage, () => setConnected(true), () => setConnected(false));
    wsRef.current = ws;
    return () => ws.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleMessage(msg) {
    switch (msg.type) {
      case 'registered':
        setMyUsername(msg.username);
        setRegisterError(null);
        break;
      case 'register-error':
        setRegisterError(msg.reason);
        break;
      case 'directory':
        setDirectory(msg.users);
        break;
      case 'search-results':
        setSearchResults(msg.results);
        break;
      case 'incoming-call':
        setIncomingFrom(msg.from);
        break;
      case 'call-pending':
        flashStatus(`Calling ${msg.to}…`);
        break;
      case 'call-error':
        flashStatus(msg.reason, 3500);
        pendingOutgoingToRef.current = null;
        break;
      case 'call-declined':
        flashStatus(`${msg.by} declined the call.`, 3500);
        pendingOutgoingToRef.current = null;
        break;
      case 'call-accepted': {
        const peer = msg.by;
        remoteUsernameRef.current = peer;
        setCallPeer(peer);
        setCallState('connecting');
        setIncomingFrom(null);
        const isCaller = pendingOutgoingToRef.current === peer;
        pendingOutgoingToRef.current = null;
        startWebRTC(isCaller, peer);
        break;
      }
      case 'offer':
        handleOffer(msg.from, msg.data);
        break;
      case 'answer':
        if (pcRef.current) applyAnswer(pcRef.current, msg.data);
        break;
      case 'ice-candidate':
        if (pcRef.current && msg.data) applyIceCandidate(pcRef.current, msg.data);
        break;
      case 'hang-up':
        flashStatus(`${msg.from} ended the call.`, 3000);
        teardownCall();
        break;
      case 'incoming-chat': {
        const { from, text, ts } = msg;
        const entry = { from, text, ts, self: false };
        setChatMessages((prev) => ({
          ...prev,
          [from]: [...(prev[from] || []), entry],
        }));
        if (activeChatRef.current !== from) {
          setUnreadCounts((prev) => ({
            ...prev,
            [from]: (prev[from] || 0) + 1,
          }));
        }
        break;
      }
      default:
        break;
    }
  }

  // ---------------- actions ----------------
  const register = useCallback((username) => {
    sendMessage(wsRef.current, 'register', { username });
  }, []);

  const search = useCallback((query) => {
    sendMessage(wsRef.current, 'search', { query });
  }, []);

  const requestCall = useCallback((username) => {
    pendingOutgoingToRef.current = username;
    sendMessage(wsRef.current, 'call-request', { to: username });
  }, []);

  const respondToCall = useCallback(
    (accept) => {
      const from = incomingFrom;
      setIncomingFrom(null);
      if (!from) return;
      sendMessage(wsRef.current, 'call-response', { to: from, accept });
      if (accept) {
        remoteUsernameRef.current = from;
        setCallPeer(from);
        setCallState('connecting');
      }
    },
    [incomingFrom]
  );

  async function startWebRTC(isCaller, peer) {
    const pc = createPeerConnection({
      onRemoteTrack: (stream) => setRemoteStream(stream),
      onIceCandidate: (candidate) => sendMessage(wsRef.current, 'ice-candidate', { to: peer, data: candidate }),
      onConnectionStateChange: (state) => {
        if (state === 'connected') setCallState('live');
      },
    });
    pcRef.current = pc;

    const stream = await getLocalStream();
    if (stream) {
      localStreamRef.current = stream;
      setLocalStream(stream);
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    }

    if (isCaller) {
      const offer = await createOffer(pc);
      sendMessage(wsRef.current, 'offer', { to: peer, data: offer });
    }
  }

  async function handleOffer(from, data) {
    remoteUsernameRef.current = from;
    setCallPeer(from);
    setCallState('connecting');
    if (!pcRef.current) await startWebRTC(false, from);
    const answer = await createAnswer(pcRef.current, data);
    sendMessage(wsRef.current, 'answer', { to: from, data: answer });
  }

  const hangUp = useCallback(() => {
    if (remoteUsernameRef.current) {
      sendMessage(wsRef.current, 'hang-up', { to: remoteUsernameRef.current });
    }
    teardownCall();
  }, []);

  function teardownCall() {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    stopStream(localStreamRef.current);
    localStreamRef.current = null;
    remoteUsernameRef.current = null;
    setCallState('idle');
    setCallPeer(null);
    setLocalStream(null);
    setRemoteStream(null);
  }

  const toggleTrack = useCallback((kind, enabled) => {
    localStreamRef.current
      ?.getTracks()
      .filter((t) => t.kind === kind)
      .forEach((t) => (t.enabled = enabled));
  }, []);

  const sendChat = useCallback((to, text) => {
    const trimmed = text.trim();
    if (!trimmed || !wsRef.current) return;
    sendMessage(wsRef.current, 'chat-message', { to, text: trimmed });
    const entry = { from: null, text: trimmed, ts: Date.now(), self: true };
    setChatMessages((prev) => ({
      ...prev,
      [to]: [...(prev[to] || []), entry],
    }));
  }, []);

  const openChat = useCallback((username) => {
    activeChatRef.current = username;
    setUnreadCounts((prev) => ({ ...prev, [username]: 0 }));
  }, []);

  const closeChat = useCallback(() => {
    activeChatRef.current = null;
  }, []);

  return {
    connected,
    myUsername,
    registerError,
    directory,
    searchResults,
    incomingFrom,
    statusMessage,
    callState,
    callPeer,
    localStream,
    remoteStream,
    chatMessages,
    unreadCounts,
    register,
    search,
    requestCall,
    respondToCall,
    hangUp,
    toggleTrack,
    sendChat,
    openChat,
    closeChat,
  };
}
