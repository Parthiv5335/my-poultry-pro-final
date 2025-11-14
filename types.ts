export interface Profile {
  phone: string;
  name: string;
  pinSalt: string;
  pinHash: string;
  createdAt: string;
}

export interface Meta {
  id: string;
  value: any;
}

export interface Batch {
  id: number;
  ownerPhone: string;
  name: string;
  initialCount: number;
  startDate: string;
  status: 'active' | 'closed';
  createdAt: string;
  breed?: string;
  notes?: string;
  initialFeedBags?: number;
  gcResult?: GCResult;
  soldCount?: number;
  soldWeightKg?: number;
  closedAt?: string;
}

export interface DailyRecord {
  id: number;
  ownerPhone: string;
  batchId: number;
  date: string;
  createdAt: string;
  type: 'daily' | 'sale' | 'purchase';
  mortality?: number;
  feedBags?: number;
  feedKg?: number;
  feedType?: string;
  avgBodyWeight?: number;
  saleCount?: number;
  saleWeightKg?: number;
  salePricePerKg?: number;
}

export interface FeedPurchase {
  id: number;
  ownerPhone: string;
  date: string;
  bags: number;
  pricePerBag: number | null;
  feedType: string;
  supplier?: string;
  createdAt: string;
}

export interface GCSettings {
  id: 'gc-settings';
  ownerPhone: string;
  chickRate: number;
  feedCostPerKg: number;
  bagWeightKg: number;
  adminRate: number;
  fixedRaisingCost: number;
  profitThreshold: number;
  tdsPercent: number;
}

export interface Settings {
  id: string;
  ownerPhone: string;
  [key: string]: any;
}

export interface BackupData {
  profile?: Profile;
  batches: Batch[];
  daily_records: DailyRecord[];
  feed_purchases: FeedPurchase[];
  settings: (Settings | GCSettings)[];
}

export interface EncryptedBackup {
  version: number;
  salt: string;
  iv: string;
  ciphertext: string;
  meta: {
    createdAt: string;
    records: number;
  };
}

export interface GCResult {
  chickTotal: number;
  feedTotalCost: number;
  chickCostPerKg: number;
  feedCostPerKg: number;
  adminCostPerKg: number;
  medicineCostPerKg: number;
  totalCostPerKg: number;
  thresholdDiff: number;
  efficiencyBonusPerKg: number;
  finalRaisingCostPerKg: number;
  totalReceivable: number;
  bankAmountAfterTds: number;
  inputs: {
    housedBirds: number;
    totalSoldWeight: number;
    totalFeedBags: number;
    medicineTotal: number;
  };
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}