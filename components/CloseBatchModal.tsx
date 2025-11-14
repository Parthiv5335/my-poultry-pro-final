import React, { useState, useEffect } from 'react';
import Modal from './common/Modal';
import { updateBatch, getDailyRecords, getGCSettings } from '../services/db';
import { useApp } from '../App';
import { useToast } from '../hooks/useToast';
import { calculateGC } from '../utils/calculations';
import type { Batch, DailyRecord } from '../types';
import { motion } from 'framer-motion';

interface CloseBatchModalProps {
    batch: Batch;
    onClose: () => void;
}

const inputClasses = "w-full p-3 bg-brand-accent-light/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-accent text-brand-text-strong shadow-farm-inner";

const FormField: React.FC<{label: string, children: React.ReactNode, helperText?: string}> = ({label, children, helperText}) => (
    <div>
        <label className="block text-sm font-bold text-brand-text-soft">{label}</label>
        <div className="mt-1">
            {children}
        </div>
        {helperText && <p className="text-xs text-brand-text-soft mt-1">{helperText}</p>}
    </div>
);

export default function CloseBatchModal({ batch, onClose }: CloseBatchModalProps) {
    const [soldWeightKg, setSoldWeightKg] = useState('');
    const [totalFeedBags, setTotalFeedBags] = useState('');
    const [medicineCost, setMedicineCost] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const { refreshData, user } = useApp();
    const { addToast } = useToast();

    useEffect(() => {
        const fetchRecords = async () => {
            if (!user) return;
            const recs = await getDailyRecords(user.phone, batch.id);
            const dailyRecs = recs.filter(r => r.type === 'daily');
            const feedUsed = dailyRecs.reduce((sum, r) => sum + (r.feedBags || 0), 0);
            setTotalFeedBags(feedUsed.toFixed(2));
        };
        fetchRecords();
    }, [batch, user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!soldWeightKg) {
            addToast('Please fill all required fields.', 'error');
            return;
        }

        if (!user) {
            addToast('You must be logged in.', 'error');
            return;
        }
        
        setIsLoading(true);
        try {
            const settings = await getGCSettings(user.phone);
            
            const gcResult = calculateGC({
                housedBirds: batch.initialCount,
                totalSoldWeight: Number(soldWeightKg),
                totalFeedBags: Number(totalFeedBags),
                medicineTotal: Number(medicineCost) || 0,
                settings,
            });

            await updateBatch(batch.id, {
                status: 'closed',
                soldWeightKg: Number(soldWeightKg),
                closedAt: new Date().toISOString(),
                gcResult,
            });

            addToast('Batch closed & report generated!', 'success');
            refreshData();
            onClose();
        } catch (err: any) {
            addToast(err.message || 'Failed to close batch.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={`Close Batch: ${batch.name}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Total Final Live Weight (kg) *">
                    <input type="number" step="0.1" value={soldWeightKg} onChange={e => setSoldWeightKg(e.target.value)} required className={inputClasses}/>
                </FormField>
                <FormField label="Total Feed Used (bags)" helperText="Prefilled from daily records, but can be adjusted.">
                     <input type="number" step="0.1" value={totalFeedBags} onChange={e => setTotalFeedBags(e.target.value)} required className={inputClasses}/>
                </FormField>
                 <FormField label="Total Medicine Cost (₹, Optional)">
                    <input type="number" min="0" value={medicineCost} onChange={e => setMedicineCost(e.target.value)} placeholder="0" className={inputClasses}/>
                </FormField>

                <motion.button whileTap={{scale: 0.95}} type="submit" disabled={isLoading} className="w-full bg-brand-accent text-white py-3.5 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all duration-300 shadow-lg shadow-brand-accent/30 disabled:bg-gray-400 disabled:shadow-none mt-2">
                    {isLoading ? 'Processing...' : 'Confirm & Generate Report'}
                </motion.button>
            </form>
        </Modal>
    );
}