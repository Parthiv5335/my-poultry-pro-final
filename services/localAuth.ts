

import { encode, decode } from 'js-base64';
import { getDB } from './db';
import type { Profile } from '../types';

// Helper to convert ArrayBuffer to Base64 string
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return encode(binary, true);
}

// Helper to convert Base64 string to ArrayBuffer
function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary_string = decode(base64);
  const len = binary_string.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes.buffer;
}

async function genSalt(): Promise<string> {
  const sb = crypto.getRandomValues(new Uint8Array(16));
  return arrayBufferToBase64(sb.buffer);
}

async function derivePinHash(pin: string, saltB64: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = new Uint8Array(base64ToArrayBuffer(saltB64));
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits','deriveKey']);
  const key = await crypto.subtle.deriveKey({
    name: 'PBKDF2',
    salt,
    iterations: 100000,
    hash: 'SHA-256'
  }, keyMaterial, { name: 'HMAC', hash: 'SHA-256', length: 256 }, true, ['sign']);
  const raw = await crypto.subtle.exportKey('raw', key);
  return arrayBufferToBase64(raw);
}

export async function registerLocal({ phone, pin, name = '' }: Pick<Profile, 'phone' | 'name'> & {pin: string}): Promise<Profile> {
  if (!phone || !pin) throw new Error('Phone and PIN required');
  if (!/^\d{4}$/.test(pin)) {
    throw new Error('PIN must be a 4-digit number.');
  }
  const db = await getDB();
  const existing = await db.get('profile', phone);
  if (existing) throw new Error('Phone already registered on this device');
  
  const salt = await genSalt();
  const pinHash = await derivePinHash(pin, salt);
  const profile: Profile = { phone, name, pinSalt: salt, pinHash, createdAt: new Date().toISOString() };
  
  await db.put('profile', profile);
  await db.put('meta', { id: 'currentSessionPhone', value: phone });
  return profile;
}

export async function loginLocal({ phone, pin }: {phone: string, pin: string}): Promise<Profile> {
  const db = await getDB();
  const profile = await db.get('profile', phone);
  if (!profile) throw new Error('No account found on this device');
  
  const candidate = await derivePinHash(pin, profile.pinSalt);
  if (candidate !== profile.pinHash) {
    const failKey = `failed_${phone}`;
    const fail = (await db.get('meta', failKey)) || { id: failKey, value: 0 };
    fail.value = Number(fail.value || 0) + 1;
    await db.put('meta', fail);
    if (fail.value >= 5) {
      await db.put('meta', { id: `lock_${phone}`, value: Date.now() + 30000 }); // 30s lock
    }
    throw new Error('Invalid PIN');
  }

  const lock = await db.get('meta', `lock_${phone}`);
  if (lock && Number(lock.value) > Date.now()) throw new Error('Account locked, try later');
  
  await db.put('meta', { id: `failed_${phone}`, value: 0 });
  await db.put('meta', { id: 'currentSessionPhone', value: phone });
  return profile;
}

export async function logoutLocal(): Promise<void> {
  const db = await getDB();
  await db.delete('meta', 'currentSessionPhone');
}

export async function getCurrentUser(): Promise<Profile | null> {
  const db = await getDB();
  const meta = await db.get('meta', 'currentSessionPhone');
  if (!meta || !meta.value) return null;
  const profile = await db.get('profile', meta.value);
  return profile || null;
}
