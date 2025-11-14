import React, { useEffect, useState, useMemo } from 'react';
import { getBatches, getDailyRecords, getFeedPurchases } from '../services/db';
import { motion } from 'framer-motion';
import type { Batch, DailyRecord, FeedPurchase } from '../types';
import { useApp } from '../App';
import StatPod from './common/StatPod';
import FeedStockCard from './dashboard/FeedStockCard';
import Lottie from 'lottie-react';
import { TimeOfDayIllustration, AddBatchIcon, DailyEntryIcon, FeedPurchaseIcon, SellBirdsIcon } from './common/Icons';
import QuickActionButton from './dashboard/QuickActionButton';

const DashboardHeader = ({ name, batches, records }: { name: string, batches: Batch[], records: DailyRecord[] }) => {
  const activeBatchInfo = useMemo(() => {
    const latestActiveBatch = batches
      .filter(b => b.status === 'active')
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())[0];

    if (!latestActiveBatch) {
      return { label: "No Active Batches" };
    }

    const startDate = new Date(latestActiveBatch.startDate);
    const today = new Date();
    const diffTime = Math.max(0, today.getTime() - startDate.getTime());
    const dayCount = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    return {
      label: `${latestActiveBatch.name} • Day ${dayCount}`
    };
  }, [batches]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };
  
  return (
    <div className="flex items-center justify-between">
      <div className="w-24 h-24 -ml-4 -my-4">
        <TimeOfDayIllustration />
      </div>
      <div className="text-right">
        <h1 className="text-2xl font-bold text-brand-text-strong">{getGreeting()}, {name}</h1>
        <div className="text-sm font-semibold bg-brand-accent-light text-brand-accent px-3 py-1 rounded-full inline-block mt-1">
          {activeBatchInfo.label}
        </div>
      </div>
    </div>
  )
};

export default function Dashboard({ dataVersion }: { dataVersion: number }) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [dailyRecords, setDailyRecords] = useState<DailyRecord[]>([]);
  const [feedPurchases, setFeedPurchases] = useState<FeedPurchase[]>([]);
  const { openModal, user } = useApp();
  
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      const [b, dr, fp] = await Promise.all([
        getBatches(user.phone),
        getDailyRecords(user.phone),
        getFeedPurchases(user.phone),
      ]);
      setBatches(b);
      setDailyRecords(dr);
      setFeedPurchases(fp);
    };
    fetchData();
  }, [dataVersion, user]);

  const { activeBatches, stats, feedStock } = useMemo(() => {
    const active = batches.filter(b => b.status === 'active');
    
    const stock: { [key: string]: number } = {};
    feedPurchases.forEach(p => {
      stock[p.feedType] = (stock[p.feedType] || 0) + p.bags;
    });
    dailyRecords.forEach(r => {
      if (r.type === 'daily' && r.feedType && r.feedBags) {
        stock[r.feedType] = (stock[r.feedType] || 0) - r.feedBags;
      }
    });

    let liveBirds = 0;
    let totalMortality = 0;
    let totalFeedBags = 0;
    let liveFCR = 0;
    
    if (active.length > 0) {
      active.forEach(batch => {
        const batchRecords = dailyRecords.filter(r => r.batchId === batch.id);
        const mort = batchRecords.reduce((s, it) => s + (it.mortality || 0), 0);
        const sold = batchRecords.filter(r => r.type === 'sale').reduce((s, r) => s + (r.saleCount || 0), 0);
        const currentLive = batch.initialCount - mort - sold;

        liveBirds += currentLive;
        totalMortality += mort;

        const feedForBatch = batchRecords.reduce((s, it) => s + (it.feedBags || 0), 0);
        totalFeedBags += feedForBatch;
        
        const latestWeightRecord = batchRecords.filter(r => r.avgBodyWeight && r.avgBodyWeight > 0).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
        if(latestWeightRecord?.avgBodyWeight) {
            const estimatedWeight = currentLive * latestWeightRecord.avgBodyWeight;
            const totalFeedKg = feedForBatch * 50;
            if(estimatedWeight > 0) liveFCR = totalFeedKg / estimatedWeight;
        }
      });
    }
    
    return { activeBatches: active, stats: { liveBirds, totalMortality, totalFeedBags, liveFCR }, feedStock: stock };
  }, [batches, dailyRecords, feedPurchases]);

  return (
    <div data-dashboard="true" className="h-full flex flex-col p-4 space-y-4 pb-24">
      <DashboardHeader name={user?.name || 'Farmer'} batches={batches} records={dailyRecords} />
      
      <div className="dashboard-grid grid grid-cols-2 gap-4">
        <StatPod
          label="Live Birds"
          value={stats.liveBirds}
          iconType="chick"
        />
        <StatPod
          label="Mortality"
          value={stats.totalMortality}
          iconType="mortality"
          status={stats.totalMortality > (stats.liveBirds * 0.05) ? 'bad' : 'neutral'}
        />
        <StatPod
          label="Feed Used"
          value={stats.totalFeedBags}
          subValue="bags"
          decimals={1}
          iconType="feedBag"
        />
         <StatPod
          label="Live FCR"
          value={stats.liveFCR}
          iconType="chart"
          decimals={2}
          emptyText="N/A"
          status={stats.liveFCR > 0 ? (stats.liveFCR < 1.7 ? 'good' : 'bad') : 'neutral'}
        />
      </div>

      <FeedStockCard feedStock={feedStock} />

      <div className="flex-grow" />

      <div className="quick-actions">
        <h2 className="text-lg font-bold text-brand-text-strong mb-2">Quick Actions</h2>
        <div className="grid grid-cols-4 gap-3">
          <QuickActionButton label="New Batch" icon={<AddBatchIcon/>} onClick={() => openModal('addBatch')} />
          <QuickActionButton label="Daily Entry" icon={<DailyEntryIcon/>} onClick={() => openModal('addRecord')} />
          <QuickActionButton label="Feed Purchase" icon={<FeedPurchaseIcon/>} onClick={() => openModal('addPurchase')} />
          <QuickActionButton label="Sell Birds" icon={<SellBirdsIcon/>} onClick={() => openModal('addSale')} />
        </div>
      </div>
    </div>
  );
}