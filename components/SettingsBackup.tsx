import React, { useState, useEffect, useCallback } from 'react';
import { backupNowUI, restoreFromFile } from '../services/backupActions';
import PreviewUnavailable from './PreviewUnavailable';
import { useToast } from '../hooks/useToast';
import { useApp } from '../App';
import { getBatches, getGCSettings, updateGCSettings } from '../services/db';
import type { Batch, GCSettings } from '../types';
import Lottie from 'lottie-react';
import { motion } from 'framer-motion';

const EarningsSummary: React.FC<{batches: Batch[]}> = ({ batches }) => {
    const [coinAnim, setCoinAnim] = useState(null);
    useEffect(() => {
        fetch('/lottie/coin_rise.json').then(res => res.json()).then(setCoinAnim);
    }, []);

    const closedBatches = batches.filter(b => b.status === 'closed' && b.gcResult).sort((a,b) => new Date(b.closedAt!).getTime() - new Date(a.closedAt!).getTime());
    
    const totalEarnings = closedBatches.reduce((sum, b) => sum + (b.gcResult?.bankAmountAfterTds || 0), 0);

    return (
        <div className="bg-brand-surface p-4 rounded-3xl shadow-farm">
            <h2 className="text-xl font-bold text-brand-text-strong mb-4">Earnings Summary</h2>
            <div className="p-4 bg-brand-accent-light rounded-2xl text-center relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-24 h-24 opacity-80">
                    {coinAnim && <Lottie animationData={coinAnim} loop autoplay />}
                </div>
                <p className="text-sm font-bold text-brand-text-soft">Total Receivable (after TDS)</p>
                <p className="text-4xl font-bold text-status-excellent">₹{totalEarnings.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
            </div>
            <div className="mt-4 space-y-2">
                <h3 className="text-sm font-bold text-brand-text-soft">By Batch</h3>
                 {closedBatches.length > 0 ? closedBatches.slice(0, 3).map(batch => (
                    <div key={batch.id} className="flex justify-between items-center text-sm p-3 bg-brand-accent-light/50 rounded-2xl">
                        <span className="font-bold text-brand-text-strong">{batch.name}</span>
                        <span className="font-bold text-status-excellent">+ ₹{batch.gcResult?.bankAmountAfterTds.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                    </div>
                 )) : <p className="text-sm text-brand-text-soft text-center py-4">No closed batches with earnings yet.</p>}
            </div>
        </div>
    )
};

const SettingsField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & {label: string}> = ({label, ...props}) => (
    <div>
        <label className="block text-sm font-bold text-brand-text-soft">{label}</label>
        <input {...props} className="mt-1 w-full p-2 bg-brand-accent-light/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent text-brand-text-strong shadow-farm-inner" />
    </div>
);

const GCSettingsEditor: React.FC = () => {
    const { user } = useApp();
    const { addToast } = useToast();
    const [settings, setSettings] = useState<Omit<GCSettings, 'id' | 'ownerPhone'>>({
      chickRate: 28, feedCostPerKg: 40, bagWeightKg: 50, adminRate: 2,
      fixedRaisingCost: 6.5, profitThreshold: 85, tdsPercent: 1,
    });

    useEffect(() => {
        if(user) getGCSettings(user.phone).then(setSettings);
    }, [user]);

    const handleSave = async () => {
        if (!user) return;
        await updateGCSettings(user.phone, settings);
        addToast('Settings saved!', 'success');
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(s => ({...s, [name]: Number(value)}));
    };

    return (
      <div className="bg-brand-surface p-4 rounded-3xl shadow-farm">
          <h2 className="text-xl font-bold text-brand-text-strong mb-4">Calculator Settings</h2>
          <div className="grid grid-cols-2 gap-4">
              <SettingsField label="Chick Rate (₹)" name="chickRate" type="number" value={settings.chickRate} onChange={handleChange} />
              <SettingsField label="Feed Cost (₹/kg)" name="feedCostPerKg" type="number" value={settings.feedCostPerKg} onChange={handleChange} />
              <SettingsField label="Bag Weight (kg)" name="bagWeightKg" type="number" value={settings.bagWeightKg} onChange={handleChange} />
              <SettingsField label="Admin Rate (₹)" name="adminRate" type="number" value={settings.adminRate} onChange={handleChange} />
              <SettingsField label="Fixed Raising (₹/kg)" name="fixedRaisingCost" type="number" value={settings.fixedRaisingCost} onChange={handleChange} />
              <SettingsField label="Profit Threshold (₹)" name="profitThreshold" type="number" value={settings.profitThreshold} onChange={handleChange} />
          </div>
          <motion.button whileTap={{scale:0.95}} onClick={handleSave} className="mt-4 w-full bg-brand-icon text-white font-bold py-3 rounded-2xl">Save Settings</motion.button>
      </div>
    );
};

export default function SettingsBackup({ onLogout, dataVersion }: { onLogout: () => void; dataVersion: number; }) {
  const [isLoading, setIsLoading] = useState(false);
  const [batches, setBatches] = useState<Batch[]>([]);
  const { addToast } = useToast();
  const { user } = useApp();
  const isLimitedMode = (window as any).__APP_LIMITED_MODE__;
  const [showPreviewWarning, setShowPreviewWarning] = useState(false);
  
  useEffect(() => {
    if(user) getBatches(user.phone).then(setBatches);
  }, [user, dataVersion]);

  const handleAction = (action: () => void) => {
    if (isLimitedMode) {
      setShowPreviewWarning(true);
    } else {
      action();
    }
  };

  const onBackup = async () => {
    if (!user) {
        addToast('You must be logged in to perform a backup.', 'error');
        return;
    }
    try {
      const pass = prompt('Create a backup passphrase (keep this safe!):');
      if (!pass) { addToast('Backup cancelled.', 'info'); return; }
      
      setIsLoading(true);
      addToast('Creating backup...', 'info');
      await backupNowUI(user.phone, pass);
      addToast('Backup successful! File saved.', 'success');
    } catch (e: any) {
      addToast('Backup failed: ' + (e.message || 'Unknown error'), 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const onRestore = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.enc,.json';
      input.onchange = async (ev) => {
        try {
            const target = ev.target as HTMLInputElement;
            const file = target.files?.[0];
            if (!file) { addToast('No file selected.', 'info'); return; }
            
            const pass = prompt('Enter passphrase for this backup:');
            if (pass === null) { addToast('Restore cancelled.', 'info'); return; }
            
            setIsLoading(true);
            addToast('Restoring from backup...', 'info');
            const result = await restoreFromFile(file, pass, true);
            addToast(`Restore complete for ${result.phone}. Please reload.`, 'success');
        } catch (e: any) {
            addToast('Restore failed: ' + (e.message || 'Unknown error'), 'error');
        } finally {
            setIsLoading(false);
        }
      };
      input.click();
  };

  if (showPreviewWarning) {
      return <PreviewUnavailable onContinueLimited={() => setShowPreviewWarning(false)} />;
  }

  return (
    <div className="space-y-6">
    <div className="bg-brand-surface p-4 rounded-3xl shadow-farm">
      <h2 className="text-xl font-bold text-brand-text-strong mb-2">Profile</h2>
       <div className="p-4 bg-brand-accent-light/50 rounded-2xl">
            <p className="font-bold text-brand-text-strong text-lg">{user?.name}</p>
            <p className="text-sm text-brand-text-soft">{user?.phone}</p>
        </div>
    </div>

    <EarningsSummary batches={batches} />

    <GCSettingsEditor />

    <div className="bg-brand-surface p-4 rounded-3xl shadow-farm">
      <h2 className="text-xl font-bold text-brand-text-strong mb-2">Data Management</h2>
      <p className="text-sm text-brand-text-soft mb-4">
        Protect your data by creating encrypted local backups. Store the downloaded file safely.
      </p>
      
      <div className="space-y-3">
        <motion.button
          whileTap={{scale:0.95}}
          onClick={() => handleAction(onBackup)}
          disabled={isLoading}
          className="w-full px-4 py-3 bg-brand-accent text-white rounded-2xl font-bold hover:bg-opacity-90 transition-colors disabled:opacity-50 shadow-lg shadow-brand-accent/30"
        >
          {isLoading ? 'Processing...' : 'Backup Data Now'}
        </motion.button>
        <motion.button
          whileTap={{scale:0.95}}
          onClick={() => handleAction(onRestore)}
          disabled={isLoading}
          className="w-full px-4 py-3 border-2 border-brand-accent text-brand-accent rounded-2xl font-bold hover:bg-brand-accent/10 transition-colors disabled:opacity-50"
        >
          {isLoading ? 'Processing...' : 'Restore from Backup'}
        </motion.button>
      </div>
    </div>
     <div className="bg-brand-surface p-4 rounded-3xl shadow-farm">
        <motion.button
            whileTap={{scale:0.95}}
            onClick={onLogout}
            className="w-full px-4 py-3 bg-danger-bg text-danger rounded-2xl font-bold hover:bg-danger/20 transition-colors disabled:opacity-50"
        >
            Logout
        </motion.button>
     </div>
      <footer className="text-center text-sm text-brand-text-soft mt-4 pb-4">
        Created by Parthiv Patel
      </footer>
    </div>
  );
}