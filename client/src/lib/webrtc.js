// Wraps a single RTCPeerConnection and the local media stream for one call.
// Signaling messages (offer/answer/ice-candidate) are sent out via the
// provided `sendSignal` callback and fed back in via the methods below.

const RTC_CONFIG = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export function createPeerConnection({ onRemoteTrack, onIceCandidate, onConnectionStateChange }) {
  const pc = new RTCPeerConnection(RTC_CONFIG);

  pc.onicecandidate = (e) => {
    if (e.candidate) onIceCandidate(e.candidate);
  };
  pc.ontrack = (e) => onRemoteTrack(e.streams[0]);
  pc.onconnectionstatechange = () => onConnectionStateChange(pc.connectionState);

  return pc;
}

export async function getLocalStream() {
  try {
    return await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  } catch {
    return null; // camera/mic blocked — signaling still works, just no local media
  }
}

export async function createOffer(pc) {
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  return offer;
}

export async function createAnswer(pc, remoteOffer) {
  await pc.setRemoteDescription(new RTCSessionDescription(remoteOffer));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);
  return answer;
}

export async function applyAnswer(pc, remoteAnswer) {
  await pc.setRemoteDescription(new RTCSessionDescription(remoteAnswer));
}

export async function applyIceCandidate(pc, candidate) {
  try {
    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  } catch {
    // benign if it arrives after the connection closed
  }
}

export function stopStream(stream) {
  stream?.getTracks().forEach((t) => t.stop());
}
