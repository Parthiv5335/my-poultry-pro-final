import { openDB, IDBPDatabase, DBSchema } from 'idb';
import type { Profile, Meta, Batch, DailyRecord, FeedPurchase, Settings, GCSettings, BackupData } from '../types';

const DB_NAME = 'my-poultry-farm-db';
const DB_VERSION = 1;

interface MyPoultryDB extends DBSchema {
  profile: { key: string; value: Profile; };
  meta: { key: string; value: Meta; };
  batches: { key: number; value: Batch; indexes: { 'ownerPhone': string } };
  daily_records: { key: number; value: DailyRecord; indexes: { 'ownerPhone': string, 'batchId': number } };
  feed_purchases: { key: number; value: FeedPurchase; indexes: { 'ownerPhone': string } };
  settings: { key: string; value: Settings | GCSettings; };
}

let dbPromise: Promise<IDBPDatabase<MyPoultryDB>> | null = null;

const getDB = () => {
    if (!dbPromise) {
        dbPromise = openDB<MyPoultryDB>(DB_NAME, DB_VERSION, {
            upgrade(db) {
                if (!db.objectStoreNames.contains('profile')) db.createObjectStore('profile', { keyPath: 'phone' });
                if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'id' });
                if (!db.objectStoreNames.contains('batches')) {
                    const batchStore = db.createObjectStore('batches', { keyPath: 'id', autoIncrement: true });
                    batchStore.createIndex('ownerPhone', 'ownerPhone');
                }
                if (!db.objectStoreNames.contains('daily_records')) {
                    const recordStore = db.createObjectStore('daily_records', { keyPath: 'id', autoIncrement: true });
                    recordStore.createIndex('ownerPhone', 'ownerPhone');
                    recordStore.createIndex('batchId', 'batchId');
                }
                if (!db.objectStoreNames.contains('feed_purchases')) {
                    const feedStore = db.createObjectStore('feed_purchases', { keyPath: 'id', autoIncrement: true });
                    feedStore.createIndex('ownerPhone', 'ownerPhone');
                }
                if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'id' });
            }
        });
    }
    return dbPromise;
};

export { getDB };

// Batch Operations
export async function addBatch(phone: string, batch: Omit<Batch, 'id' | 'ownerPhone' | 'createdAt'>): Promise<number> {
  const db = await getDB();
  const data: Omit<Batch, 'id'> = { ...batch, ownerPhone: phone, createdAt: new Date().toISOString() };
  return db.add('batches', data as Batch);
}

export async function getBatches(phone: string): Promise<Batch[]> {
  const db = await getDB();
  return db.getAllFromIndex('batches', 'ownerPhone', phone);
}

export async function getBatch(id: number): Promise<Batch | undefined> {
    const db = await getDB();
    return db.get('batches', id);
}

export async function getBatchWithRecords(batchId: number): Promise<{ batch: Batch | undefined; records: DailyRecord[] }> {
    const db = await getDB();
    const batch = await db.get('batches', batchId);
    if (!batch) return { batch: undefined, records: [] };
    const records = await db.getAllFromIndex('daily_records', 'batchId', batchId);
    return { batch, records };
}

export async function updateBatch(id: number, data: Partial<Omit<Batch, 'id'>>): Promise<number> {
    const db = await getDB();
    const batch = await db.get('batches', id);
    if (!batch) throw new Error('Batch not found');
    const updatedBatch = { ...batch, ...data };
    return db.put('batches', updatedBatch);
}

// Record Operations
export async function addDailyRecord(phone: string, record: Omit<DailyRecord, 'id' | 'ownerPhone' | 'createdAt'>): Promise<number> {
  const db = await getDB();
  const data: Omit<DailyRecord, 'id'> = { ...record, ownerPhone: phone, createdAt: new Date().toISOString() };
  return db.add('daily_records', data as DailyRecord);
}

export async function getDailyRecords(phone: string, batchId?: number): Promise<DailyRecord[]> {
  const db = await getDB();
  if (batchId !== undefined) {
      return db.getAllFromIndex('daily_records', 'batchId', batchId);
  }
  return db.getAllFromIndex('daily_records', 'ownerPhone', phone);
}

// Feed Purchase Operations
export async function addFeedPurchase(phone: string, purchase: Omit<FeedPurchase, 'id' | 'ownerPhone' | 'createdAt'>): Promise<number> {
  const db = await getDB();
  const data: Omit<FeedPurchase, 'id'> = { ...purchase, ownerPhone: phone, createdAt: new Date().toISOString() };
  return db.add('feed_purchases', data as FeedPurchase);
}

export async function getFeedPurchases(phone: string): Promise<FeedPurchase[]> {
  const db = await getDB();
  return db.getAllFromIndex('feed_purchases', 'ownerPhone', phone);
}

// Settings Operations
const DEFAULT_GC_SETTINGS: Omit<GCSettings, 'id'|'ownerPhone'> = {
  chickRate: 28,
  feedCostPerKg: 40,
  bagWeightKg: 50,
  adminRate: 2,
  fixedRaisingCost: 6.5,
  profitThreshold: 85,
  tdsPercent: 1,
};

export async function getGCSettings(phone: string): Promise<GCSettings> {
    const db = await getDB();
    const settings = await db.get('settings', 'gc-settings');
    if (settings && settings.ownerPhone === phone) {
        return settings as GCSettings;
    }
    const defaultSettings: GCSettings = { ...DEFAULT_GC_SETTINGS, id: 'gc-settings', ownerPhone: phone };
    await db.put('settings', defaultSettings);
    return defaultSettings;
}

export async function updateGCSettings(phone: string, newSettings: Partial<Omit<GCSettings, 'id' | 'ownerPhone'>>): Promise<void> {
    const db = await getDB();
    const currentSettings = await getGCSettings(phone);
    const updated = { ...currentSettings, ...newSettings };
    await db.put('settings', updated);
}

// Backup & Restore
export async function exportAllDataForPhone(phone: string): Promise<BackupData> {
  const db = await getDB();
  const [profile, batches, daily_records, feed_purchases, allSettings] = await Promise.all([
    db.get('profile', phone),
    db.getAllFromIndex('batches', 'ownerPhone', phone),
    db.getAllFromIndex('daily_records', 'ownerPhone', phone),
    db.getAllFromIndex('feed_purchases', 'ownerPhone', phone),
    db.getAll('settings'),
  ]);
  return {
    profile,
    batches: batches || [],
    daily_records: daily_records || [],
    feed_purchases: feed_purchases || [],
    settings: (allSettings || []).filter(s => s.ownerPhone === phone)
  };
}

export async function importDataForPhone(phone: string, snapshot: Partial<BackupData> = {}, { merge = true } = {}): Promise<boolean> {
  const db = await getDB();
  const tx = db.transaction(['batches', 'daily_records', 'feed_purchases', 'settings'], 'readwrite');

  if (!merge) {
    const stores: ('batches' | 'daily_records' | 'feed_purchases')[] = ['batches', 'daily_records', 'feed_purchases'];
    for(const storeName of stores) {
        let cursor = await tx.objectStore(storeName).index('ownerPhone').openCursor(phone);
        while(cursor) {
            await cursor.delete();
            cursor = await cursor.continue();
        }
    }
  }

  if (snapshot.batches) for (const b of snapshot.batches) await tx.objectStore('batches').put({ ...b, ownerPhone: phone } as Batch);
  if (snapshot.daily_records) for (const r of snapshot.daily_records) await tx.objectStore('daily_records').put({ ...r, ownerPhone: phone } as DailyRecord);
  if (snapshot.feed_purchases) for (const p of snapshot.feed_purchases) await tx.objectStore('feed_purchases').put({ ...p, ownerPhone: phone } as FeedPurchase);
  if (snapshot.settings) for (const s of snapshot.settings) await tx.objectStore('settings').put({ ...s, ownerPhone: phone } as Settings | GCSettings);
  
  await tx.done;
  return true;
}