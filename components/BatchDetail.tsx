import React, { useEffect, useState, useMemo } from 'react';
import { getBatchWithRecords } from '../services/db';
import type { Batch, DailyRecord } from '../types';
import { useToast } from '../hooks/useToast';
import { motion } from 'framer-motion';
import StatCard from './common/StatPod';
import { useApp } from '../App';

interface BatchDetailProps {
    batchId: number;
    onBack: () => void;
}

export default function BatchDetail({ batchId, onBack }: BatchDetailProps) {
    const [batch, setBatch] = useState<Batch | null>(null);
    const [records, setRecords] = useState<DailyRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { addToast } = useToast();
    const { closeBatch, user } = useApp();

    useEffect(() => {
        const fetchData = async () => {
            if (!user) {
                addToast("User not found.", 'error');
                onBack();
                return;
            }
            setIsLoading(true);
            try {
                const { batch: b, records: r } = await getBatchWithRecords(batchId);
            
                if (b && b.ownerPhone === user.phone) {
                    setBatch(b);
                    setRecords(r.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
                } else {
                    addToast("Batch not found or access denied.", 'error');
                    onBack();
                }
            } catch(e: any) {
                 addToast(e.message, 'error');
                 onBack();
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [batchId, onBack, addToast, user]);

    const stats = useMemo(() => {
        if (!batch) return null;
        const dailyTypeRecords = records.filter(r => r.type === 'daily');
        const saleTypeRecords = records.filter(r => r.type === 'sale');

        const mort = dailyTypeRecords.reduce((sum, r) => sum + (r.mortality || 0), 0);
        const soldCount = saleTypeRecords.reduce((sum, r) => sum + (r.saleCount || 0), 0);
        const soldWeight = saleTypeRecords.reduce((sum, r) => sum + (r.saleWeightKg || 0), 0);

        const liveBirds = batch.initialCount - mort - soldCount;
        const feedBags = dailyTypeRecords.reduce((sum, r) => sum + (r.feedBags || 0), 0);
        const mortalityPercent = batch.initialCount > 0 ? (mort / batch.initialCount) * 100 : 0;
        
        let fcr = 0;
        const totalFeedKg = feedBags * 50;
        const totalSoldWeight = batch.status === 'closed' ? (batch.soldWeightKg || soldWeight) : soldWeight;
        
        if (totalSoldWeight && totalSoldWeight > 0) {
            fcr = totalFeedKg / totalSoldWeight;
        } else {
            const latestRecordWithWeight = dailyTypeRecords.find(r => r.avgBodyWeight && r.avgBodyWeight > 0);
            if (latestRecordWithWeight?.avgBodyWeight) {
                const estimatedTotalWeight = liveBirds * latestRecordWithWeight.avgBodyWeight;
                if(estimatedTotalWeight > 0) fcr = totalFeedKg / estimatedTotalWeight;
            }
        }

        return { mort, liveBirds, feedBags, mortalityPercent, fcr, soldCount, soldWeight };
    }, [batch, records]);

    if (isLoading) return <div className="text-center p-10 text-brand-text-strong">Loading Batch Details...</div>;
    if (!batch || !stats) return null;

    return (
        <div className="space-y-6">
             <div className="bg-brand-surface p-4 rounded-3xl shadow-farm">
                <h2 className="text-2xl font-bold text-brand-text-strong">{batch.name}</h2>
                <p className="text-brand-text-soft">{batch.breed || 'Standard Breed'}</p>
             </div>
            <div className="grid grid-cols-2 gap-4">
                <StatCard label="Live Birds" value={stats.liveBirds} iconType="chick" />
                <StatCard label="Birds Sold" value={stats.soldCount} iconType="chick" />
                <StatCard label="Mortality" value={stats.mort} iconType="mortality" status={stats.mortalityPercent > 5 ? 'bad' : 'neutral'} />
                <StatCard label="Feed Used (bags)" value={stats.feedBags} decimals={1} iconType="feedBag"/>
                <StatCard label="FCR" value={stats.fcr > 0 ? stats.fcr : null} decimals={2} iconType="chart" emptyText="N/A" status={stats.fcr > 0 ? (stats.fcr < 1.7 ? 'good' : 'bad') : 'neutral'} />
                <StatCard label="Sold Weight (kg)" value={stats.soldWeight} decimals={1} iconType="chart"/>
            </div>

            {batch.status === 'active' && (
                <div className="flex gap-4">
                    <motion.button 
                        whileTap={{ scale: 0.95 }}
                        onClick={() => closeBatch(batch)} 
                        className="w-full p-4 bg-brand-accent text-white font-bold rounded-2xl hover:bg-opacity-90 transition shadow-lg shadow-brand-accent/30">
                            Close / Sell Batch
                    </motion.button>
                </div>
            )}
            
            <div>
                <h3 className="text-xl font-bold text-brand-text-strong mb-3">Transaction History</h3>
                <div className="space-y-3">
                    {records.length > 0 ? records.map(r => (
                        <motion.div 
                            key={r.id} 
                            layout
                            initial={{opacity: 0, y: 10}}
                            animate={{opacity: 1, y: 0}}
                            className="bg-brand-surface p-3 rounded-2xl shadow-farm"
                        >
                            {r.type === 'sale' ? (
                                <div className="text-sm">
                                    <div className="flex justify-between font-bold">
                                        <span className="text-status-excellent">Sale</span>
                                        <span className="text-brand-text-soft">{new Date(r.date).toLocaleDateString('en-GB')}</span>
                                    </div>
                                    <div className="mt-1 text-brand-text-soft">
                                        Sold: <span className="font-medium text-brand-text-strong">{r.saleCount || 0} birds</span> for <span className="font-medium text-brand-text-strong">{r.saleWeightKg || 0} kg</span>
                                        {r.salePricePerKg && ` @ ₹${r.salePricePerKg}/kg`}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-sm">
                                    <div className="flex justify-between font-bold">
                                        <span className="text-brand-text-strong">Daily Record</span>
                                        <span className="text-brand-text-soft">{new Date(r.date).toLocaleDateString('en-GB')}</span>
                                    </div>
                                    <div className="mt-2 flex justify-between">
                                        <div className="text-brand-text-soft">Mortality: <span className="font-medium text-danger">{r.mortality || 0}</span></div>
                                        <div className="text-brand-text-soft">Feed: <span className="font-medium text-brand-text-strong">{r.feedBags || 0} bags</span></div>
                                    </div>
                                    {r.avgBodyWeight && r.avgBodyWeight > 0 && (
                                        <div className="mt-1 text-brand-text-soft">
                                            Avg Weight: <span className="font-medium text-brand-text-strong">{(r.avgBodyWeight * 1000).toFixed(0)} g</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    )) : (
                         <div className="text-center py-10 text-brand-text-soft bg-brand-surface/50 rounded-2xl">
                            <p>No records for this batch yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}