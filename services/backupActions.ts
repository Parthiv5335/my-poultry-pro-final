
import { exportAllDataForPhone, importDataForPhone } from './db';
import { encryptBackup, decryptBackup } from './crypto';

export async function backupNowUI(phone: string, passphrase: string): Promise<{ createdAt: string; records: number; }> {
  const snapshot = await exportAllDataForPhone(phone);
  const wrapper = await encryptBackup(snapshot, passphrase);
  const blob = new Blob([JSON.stringify(wrapper)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `MyPoultryBackup_${phone}_${new Date().toISOString().split('T')[0]}.json.enc`;
  a.click();
  URL.revokeObjectURL(a.href);
  return wrapper.meta;
}

export async function restoreFromFile(file: File, passphrase: string, merge: boolean = true): Promise<{ phone: string; counts: { batches: number; daily_records: number; feed_purchases: number; } }> {
  const text = await file.text();
  const wrapper = JSON.parse(text);
  const json = await decryptBackup(wrapper, passphrase);
  const phone = json.profile?.phone;
  if (!phone) throw new Error('Backup is missing a valid profile with a phone number.');
  
  await importDataForPhone(phone, json, { merge });
  
  return { 
    phone, 
    counts: { 
      batches: (json.batches || []).length, 
      daily_records: (json.daily_records || []).length, 
      feed_purchases: (json.feed_purchases || []).length 
    } 
  };
}