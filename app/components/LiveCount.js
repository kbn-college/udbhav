'use client';

// LiveCount — unique-device visitor counter backed by Firestore.
//
// How "one device = one count" works:
//  1. Each browser gets a random device id, saved in localStorage
//     (with a cookie as a backup). Reopening the site on the same
//     phone/browser reuses that id.
//  2. A transaction checks visitors/{deviceId}. Only if that doc does
//     not exist yet is it created and stats/visitors.count increased by 1.
//  3. onSnapshot listens to stats/visitors so the number updates live.

import { useEffect, useState } from 'react';
import { doc, onSnapshot, runTransaction, serverTimestamp } from 'firebase/firestore';
import { getDb } from '../lib/firebase';

const DEVICE_KEY = 'udbhav_device_id';
const COUNTED_KEY = 'udbhav_device_counted';
const STATS_COLLECTION = 'stats';
const STATS_DOC = 'visitors';
const VISITORS_COLLECTION = 'visitors';

// Starting number shown on the site. Real visits are added on top of this
// (Firestore stores only the real count). Override with NEXT_PUBLIC_LIVECOUNT_BASE.
const BASE_COUNT = Number(process.env.NEXT_PUBLIC_LIVECOUNT_BASE) || 150;

const HINTS = {
  'permission-denied': '→ Publish firestore.rules in Firebase Console > Firestore Database > Rules.',
  'not-found': '→ Create the Firestore database: Firebase Console > Firestore Database > Create database.',
  'failed-precondition': '→ Create the Firestore database (default) in Firebase Console.',
  'unavailable': '→ Network/offline, or the Firestore database does not exist yet.',
};

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function readCookie(name) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : null;
}

function writeCookie(name, value) {
  // ~2 years
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=63072000; path=/; SameSite=Lax`;
}

function storageGet(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function storageSet(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* private mode etc. */ }
}

function getDeviceId() {
  let id = storageGet(DEVICE_KEY) || readCookie(DEVICE_KEY);
  if (!id || !/^[A-Za-z0-9-]{8,64}$/.test(id)) id = makeId();
  storageSet(DEVICE_KEY, id);
  writeCookie(DEVICE_KEY, id);
  return id;
}

async function registerDevice(db, deviceId) {
  const statsRef = doc(db, STATS_COLLECTION, STATS_DOC);
  const visitorRef = doc(db, VISITORS_COLLECTION, deviceId);

  await runTransaction(db, async (tx) => {
    const visitorSnap = await tx.get(visitorRef);
    if (visitorSnap.exists()) return; // already counted on this device
    const statsSnap = await tx.get(statsRef);
    const current = statsSnap.exists() ? statsSnap.data().count || 0 : 0;

    tx.set(visitorRef, { firstSeen: serverTimestamp() });
    tx.set(statsRef, { count: current + 1, lastDevice: deviceId });
  });
}

export default function LiveCount() {
  const [count, setCount] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const db = getDb();
    if (!db) {
      console.error('[LiveCount] Firebase env variables missing. Check .env.local and restart `npm run dev`.');
      setError('config');
      return;
    }

    // 1) count this device once
    const deviceId = getDeviceId();
    if (storageGet(COUNTED_KEY) !== deviceId) {
      registerDevice(db, deviceId)
        .then(() => storageSet(COUNTED_KEY, deviceId))
        .catch((err) => {
          console.error('[LiveCount] could not register device:', err.code, err.message, HINTS[err.code] || '');
          setError(err.code || 'error');
        });
    }

    // 2) live listener
    const unsub = onSnapshot(
      doc(db, STATS_COLLECTION, STATS_DOC),
      (snap) => { setCount(snap.exists() ? snap.data().count || 0 : 0); setError(null); },
      (err) => {
        console.error('[LiveCount] listener error:', err.code, err.message, HINTS[err.code] || '');
        setError(err.code || 'error');
      }
    );
    return () => unsub();
  }, []);

  return (
    <span className={`live-count${error ? ' live-count--err' : ''}`} title="Unique devices that have visited">
      <style>{`
        .live-count{display:inline-flex;align-items:center;gap:8px;margin-left:auto;white-space:nowrap}
        .live-count--err .live-count__dot{background:#ef4444;animation:none}
        .live-count__dot{width:7px;height:7px;border-radius:50%;background:#22c55e;
          box-shadow:0 0 0 0 rgba(34,197,94,.7);animation:liveCountPulse 1.8s infinite}
        .live-count__num{font-variant-numeric:tabular-nums}
        @keyframes liveCountPulse{
          0%{box-shadow:0 0 0 0 rgba(34,197,94,.7)}
          70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}
          100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}
        }
        @media (prefers-reduced-motion: reduce){.live-count__dot{animation:none}}
      `}</style>
      <span className="live-count__dot" aria-hidden="true" />
      <span>Visitors</span>
      <span className="live-count__num" aria-live="polite" title={error ? `LiveCount error: ${error}` : undefined}>
        {count !== null ? (BASE_COUNT + count).toLocaleString('en-IN') : error ? '—' : '…'}
      </span>
    </span>
  );
}
