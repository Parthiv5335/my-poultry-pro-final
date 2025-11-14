import React, { useState, useEffect, useMemo } from 'react';
import Modal from './common/Modal';
import { addDailyRecord, getBatches } from '../services/db';
import { useApp } from '../App';
import type { Batch } from '../types';
import { useToast } from '../hooks/useToast';
import { motion, AnimatePresence } from 'framer-motion';

interface AddDailyRecordModalProps {
    onClose: () => void;
}

const inputClasses = "w-full p-3 bg-brand-accent-light/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-accent text-brand-text-strong shadow-farm-inner";

const FormField: React.FC<{label: string, children: React.ReactNode}> = ({label, children}) => (
    <div>
        <label className="block text-sm font-bold text-brand-text-soft">{label}</label>
        <div className="mt-1">
            {children}
        </div>
    </div>
);

export default function AddDailyRecordModal({ onClose }: AddDailyRecordModalProps) {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [selectedBatch, setSelectedBatch] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [mortality, setMortality] = useState('');
    const [feedBags, setFeedBags] = useState('');
    const [feedType, setFeedType] = useState('Starter');
    const [recordWeight, setRecordWeight] = useState(false);
    const [avgBodyWeight, setAvgBodyWeight] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { refreshData, user } = useApp();
    const { addToast } = useToast();

    useEffect(() => {
        const loadBatches = async () => {
            if(user) {
                const activeBatches = (await getBatches(user.phone)).filter(b => b.status === 'active');
                setBatches(activeBatches);
                if (activeBatches.length > 0) {
                    setSelectedBatch(String(activeBatches[0].id));
                }
            }
        };
        loadBatches();
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedBatch || !date) {
            addToast('Please select a batch and date.', 'error');
            return;
        }
        if (!user) { addToast('You must be logged in.', 'error'); return; }
        
        setIsLoading(true);
        try {
            await addDailyRecord(user.phone, {
                batchId: Number(selectedBatch),
                date,
                type: 'daily',
                mortality: Number(mortality) || 0,
                feedBags: Number(feedBags) || 0,
                feedKg: (Number(feedBags) || 0) * 50,
                feedType,
                avgBodyWeight: recordWeight && avgBodyWeight ? Number(avgBodyWeight) / 1000 : undefined,
            });
            addToast('Daily entry saved! 📝', 'success');
            refreshData();
            onClose();
        } catch (err: any) {
            addToast(err.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    const feedKg = useMemo(() => (Number(feedBags) || 0) * 50, [feedBags]);
    
    if (batches.length === 0) {
         return (
            <Modal isOpen={true} onClose={onClose} title="Add Daily Record">
                <p className="text-brand-text-soft text-center">You have no active batches. Please create a batch before adding a daily record.</p>
                 <motion.button whileTap={{scale:0.95}} onClick={onClose} className="mt-4 w-full bg-brand-accent text-white py-3.5 rounded-2xl font-bold">Close</motion.button>
            </Modal>
        );
    }

    return (
        <Modal isOpen={true} onClose={onClose} title="Add Daily Record">
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-brand-text-soft -mt-2 mb-2">Enter today’s flock data.</p>
                <FormField label="Batch">
                    <select value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)} className={inputClasses}>
                        {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </FormField>
                <FormField label="Date">
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputClasses}/>
                </FormField>
                <FormField label="Mortality">
                    <input type="number" min="0" value={mortality} onChange={e => setMortality(e.target.value)} placeholder="0" className={inputClasses}/>
                </FormField>
                <FormField label="Feed Used (bags)">
                    <input type="number" step="0.1" value={feedBags} onChange={e => setFeedBags(e.target.value)} placeholder="0.0" className={inputClasses}/>
                    <p className="text-xs text-brand-text-soft mt-1 h-4">{feedBags ? `= ${feedKg.toFixed(1)} kg` : '1 bag = 50 kg'}</p>
                </FormField>
                 <FormField label="Feed Type">
                    <select value={feedType} onChange={e => setFeedType(e.target.value)} className={inputClasses}>
                        <option>Pre-starter</option>
                        <option>Starter</option>
                        <option>Finisher</option>
                    </select>
                </FormField>
                 <div className="flex items-center justify-between">
                    <label htmlFor="recordWeight" className="text-sm font-bold text-brand-text-soft">Record Body Weight?</label>
                    <button type="button" onClick={() => setRecordWeight(!recordWeight)} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${recordWeight ? 'bg-brand-accent' : 'bg-brand-accent-light/50'}`}>
                        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${recordWeight ? 'translate-x-6' : 'translate-x-1'}`}/>
                    </button>
                 </div>
                 <AnimatePresence>
                 {recordWeight && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <FormField label="Average Weight (grams)">
                            <input type="number" step="1" value={avgBodyWeight} onChange={e => setAvgBodyWeight(e.target.value)} placeholder="e.g. 1850" className={inputClasses}/>
                        </FormField>
                    </motion.div>
                 )}
                 </AnimatePresence>
                <motion.button whileTap={{scale: 0.95}} type="submit" disabled={isLoading} className="w-full bg-brand-accent text-white py-3.5 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all duration-300 shadow-lg shadow-brand-accent/30 disabled:bg-gray-400 disabled:shadow-none mt-2">
                    {isLoading ? 'Saving...' : 'Save Daily Entry'}
                </motion.button>
            </form>
        </Modal>
    );
}