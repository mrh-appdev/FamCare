/**
 * FamCare Trystero P2P Sync Module
 * Same-WiFi / local-network peer sync via Trystero (MIT, Dan Motzenbecker).
 *
 * Usage:
 *   await window.FamCareSync.join(roomCode, getDataFn, onDataFn)
 *   await window.FamCareSync.leave()
 *   window.FamCareSync.isConnected()
 *   window.FamCareSync.getStatus()
 *
 * Loads Trystero on demand. Tries a classic-compatible build first so the
 * [send, onReceive] makeAction API works; falls back to 0.27 object API.
 */
const APP_ID = "mrh-appdev.github.io/FamCare";

let room = null;
let sendSyncFn = null;
let peerCount = 0;
let lastError = null;
let statusListeners = new Set();

function emitStatus() {
  const st = getStatus();
  statusListeners.forEach((fn) => {
    try { fn(st); } catch (_) {}
  });
  window.dispatchEvent(new CustomEvent("famcare-sync-status", { detail: st }));
}

export function getStatus() {
  return {
    connected: !!room,
    peers: peerCount,
    error: lastError
  };
}

export function onStatus(fn) {
  if (typeof fn === "function") statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

async function loadTrystero() {
  if (window.__FamCareTrystero) return window.__FamCareTrystero;

  // Prefer strategy entry points. Classic 0.20-style API is most reliable for this app.
  // 0.27 changed makeAction to an object API — we support both below.
  const urls = [
    "https://esm.sh/trystero@0.20.0/torrent",
    "https://esm.sh/trystero@0.20.0",
    "https://cdn.jsdelivr.net/npm/trystero@0.20.0/+esm",
    "https://esm.sh/trystero@0.27.0"
  ];

  let lastErr = null;
  for (const url of urls) {
    try {
      const mod = await import(/* @vite-ignore */ url);
      if (mod && (mod.joinRoom || (mod.default && mod.default.joinRoom))) {
        window.__FamCareTrystero = mod.joinRoom ? mod : mod.default;
        return window.__FamCareTrystero;
      }
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("Could not load Trystero library (network blocked?)");
}

function wireAction(roomInstance, getData, onRemoteData) {
  const action = roomInstance.makeAction("sync");

  // Classic API: [send, onReceive] or [send, get]
  // 0.27 API: { send, onMessage, onReceive, ... }
  let send;
  if (Array.isArray(action)) {
    const [sendFn, onReceive] = action;
    send = (data, peerId) => {
      try {
        if (peerId) return sendFn(data, peerId);
        return sendFn(data);
      } catch (e) {
        lastError = String(e && e.message || e);
        emitStatus();
      }
    };
    if (typeof onReceive === "function") {
      onReceive((data, peerIdOrCtx) => {
        handleIncoming(data, peerIdOrCtx, onRemoteData);
      });
    }
  } else if (action && typeof action === "object") {
    send = (data, peerId) => {
      try {
        if (typeof action.send === "function") {
          const opts = peerId ? { target: peerId } : undefined;
          return action.send(data, opts);
        }
      } catch (e) {
        lastError = String(e && e.message || e);
        emitStatus();
      }
    };
    const handler = (data, ctx) => handleIncoming(data, ctx, onRemoteData);
    if (typeof action.onMessage === "function") action.onMessage(handler);
    else if (typeof action.onReceive === "function") action.onReceive(handler);
  } else {
    throw new Error("Unsupported Trystero makeAction() shape");
  }

  sendSyncFn = send;

  // Peer join — classic: peerId string; 0.27: { peerId, userId }
  const onJoin = (peerIdOrCtx) => {
    peerCount += 1;
    emitStatus();
    const peerId = typeof peerIdOrCtx === "string"
      ? peerIdOrCtx
      : (peerIdOrCtx && (peerIdOrCtx.peerId || peerIdOrCtx.userId)) || null;
    try {
      const local = typeof getData === "function" ? getData() : null;
      if (local && send) send(local, peerId);
    } catch (e) {
      lastError = String(e && e.message || e);
      emitStatus();
    }
  };

  const onLeave = () => {
    peerCount = Math.max(0, peerCount - 1);
    emitStatus();
  };

  if (typeof roomInstance.onPeerJoin === "function") roomInstance.onPeerJoin(onJoin);
  if (typeof roomInstance.onUserJoin === "function") roomInstance.onUserJoin(onJoin);
  if (typeof roomInstance.onPeerLeave === "function") roomInstance.onPeerLeave(onLeave);
  if (typeof roomInstance.onUserLeave === "function") roomInstance.onUserLeave(onLeave);
  if (typeof roomInstance.onError === "function") {
    roomInstance.onError((err) => {
      lastError = String(err && (err.message || err.code) || err);
      emitStatus();
    });
  }

  // Broadcast our snapshot so peers already in the room receive it
  try {
    const local = typeof getData === "function" ? getData() : null;
    if (local && send) send(local);
  } catch (e) {
    lastError = String(e && e.message || e);
  }

  return send;
}

function handleIncoming(data, peerIdOrCtx, onRemoteData) {
  if (!data) return;
  try {
    window.dispatchEvent(new CustomEvent("famcare-sync-data", { detail: data }));
  } catch (_) {}
  if (typeof onRemoteData === "function") {
    try {
      const peerId = typeof peerIdOrCtx === "string"
        ? peerIdOrCtx
        : (peerIdOrCtx && (peerIdOrCtx.peerId || peerIdOrCtx.userId)) || null;
      onRemoteData(data, peerId);
    } catch (_) {}
  }
}

export async function join(roomCode, getData, onRemoteData) {
  if (room) await leave();
  lastError = null;
  peerCount = 0;

  const code = String(roomCode || "").trim().toUpperCase();
  if (!code || code.length < 4) {
    throw new Error("Room code must be at least 4 characters");
  }

  const mod = await loadTrystero();
  const joinRoom = mod.joinRoom || mod;
  if (typeof joinRoom !== "function") {
    throw new Error("Trystero joinRoom() not available");
  }

  room = joinRoom({ appId: APP_ID }, code);
  wireAction(room, getData, onRemoteData);
  emitStatus();
  return room;
}

export async function leave() {
  try {
    if (room && typeof room.leave === "function") {
      await Promise.resolve(room.leave());
    }
  } catch (_) {}
  room = null;
  sendSyncFn = null;
  peerCount = 0;
  lastError = null;
  emitStatus();
}

export function isConnected() {
  return !!room;
}

/** Push current snapshot to all connected peers (if joined). */
export function push(getData) {
  if (!sendSyncFn) return false;
  try {
    const local = typeof getData === "function" ? getData() : getData;
    if (local) {
      sendSyncFn(local);
      return true;
    }
  } catch (e) {
    lastError = String(e && e.message || e);
    emitStatus();
  }
  return false;
}

if (typeof window !== "undefined") {
  window.FamCareSync = {
    join,
    leave,
    isConnected,
    getStatus,
    onStatus,
    push
  };
}
