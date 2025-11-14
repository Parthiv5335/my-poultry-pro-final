
import { encode, decode } from 'js-base64';
import type { BackupData, EncryptedBackup } from '../types';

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

async function deriveKey(pass: string, saltB64: string, iterations = 200000): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const salt = new Uint8Array(base64ToArrayBuffer(saltB64));
  const material = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptBackup(jsonObj: BackupData, passphrase: string): Promise<EncryptedBackup> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const saltB64 = arrayBufferToBase64(salt.buffer);
  const ivB64 = arrayBufferToBase64(iv.buffer);
  
  const key = await deriveKey(passphrase, saltB64);
  const enc = new TextEncoder();
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(jsonObj)));
  
  return {
    version: 1,
    salt: saltB64,
    iv: ivB64,
    ciphertext: arrayBufferToBase64(ciphertext),
    meta: { createdAt: new Date().toISOString(), records: Object.keys(jsonObj).length }
  };
}

export async function decryptBackup(wrapper: EncryptedBackup, passphrase: string): Promise<BackupData> {
  if (!wrapper || !wrapper.salt || !wrapper.iv || !wrapper.ciphertext) throw new Error('Invalid backup file');
  
  const key = await deriveKey(passphrase, wrapper.salt);
  const dec = new TextDecoder();
  
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(base64ToArrayBuffer(wrapper.iv)) },
    key,
    new Uint8Array(base64ToArrayBuffer(wrapper.ciphertext))
  );
  
  return JSON.parse(dec.decode(plain));
}