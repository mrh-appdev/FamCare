/**
 * FamCare Trystero P2P Sync Module
 * Standalone file — loads Trystero on demand for same-WiFi / local network sync.
 * MIT licensed (Trystero by Dan Motzenbecker).
 *
 * Usage:
 *   window.FamCareSync.join(roomCode, getDataFn, onDataFn)
 *   window.FamCareSync.leave()
 */
const APP_ID = "mrh-appdev.github.io/FamCare";

let room = null;
let leaveFn = null;

async function loadTrystero() {
  if (window.Trystero) return window.Trystero;
  const mod = await import("https://esm.sh/trystero@0.27.0");
  window.Trystero = mod;
  return mod;
}

export async function join(roomCode, getData, onRemoteData) {
  if (room) await leave();
  const { joinRoom } = await loadTrystero();
  const code = String(roomCode || "").trim().toUpperCase();
  if (!code || code.length < 4) throw new Error("Room code must be at least 4 characters");

  room = joinRoom({ appId: APP_ID }, code);
  const [sendSync, onSync] = room.makeAction("sync");

  onSync((data, { peerId }) => {
    if (data) {
      window.dispatchEvent(new CustomEvent("famcare-sync-data", { detail: data }));
      if (typeof onRemoteData === "function") onRemoteData(data, peerId);
    }
  });

  room.onPeerJoin(({ peerId }) => {
    const local = typeof getData === "function" ? getData() : null;
    if (local) sendSync(local, peerId);
  });

  // Send our data immediately so the other side can merge
  const local = typeof getData === "function" ? getData() : null;
  if (local) sendSync(local);

  return room;
}

export async function leave() {
  if (room && typeof room.leave === "function") {
    room.leave();
  }
  room = null;
}

export function isConnected() {
  return !!room;
}

// Expose for non-module callers
if (typeof window !== "undefined") {
  window.FamCareSync = { join, leave, isConnected };
}
