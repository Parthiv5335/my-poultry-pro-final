
import React, { useState, useEffect } from 'react';
import Modal from './common/Modal';
import { addDailyRecord, getBatches } from '../services/db';
import { useApp } from '../App';
import type { Batch } from '../types';
import { useToast } from '../hooks/useToast';
import { motion } from 'framer-motion';

interface AddSaleModalProps {
    onClose: () => void;
}

const inputClasses = "w-full p-3 bg-brand-accent-light/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-accent text-brand-text-strong shadow-farm-inner";

const FormField: React.FC<{label: string, children: React.ReactNode}> = ({label, children}) => (
    <div>
        <label className="block text-sm font-bold text-brand-text-soft">{label}</label>
        <div className="mt-1">{children}</div>
    </div>
);

export default function AddSaleModal({ onClose }: AddSaleModalProps) {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [selectedBatch, setSelectedBatch] = useState('');
    const [saleCount, setSaleCount] = useState('');
    const [saleWeightKg, setSaleWeightKg] = useState('');
    const [salePricePerKg, setSalePricePerKg] = useState('');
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
        if (!selectedBatch || !saleCount || !saleWeightKg) {
            addToast('Please fill all required fields.', 'error');
            return;
        }

        if (!user) {
            addToast('You must be logged in.', 'error');
            return;
        }
        
        setIsLoading(true);
        try {
            await addDailyRecord(user.phone, {
                batchId: Number(selectedBatch),
                date: new Date().toISOString().split('T')[0],
                type: 'sale',
                saleCount: Number(saleCount),
                saleWeightKg: Number(saleWeightKg),
                salePricePerKg: salePricePerKg ? Number(salePricePerKg) : undefined,
            });
            addToast(`Sold ${saleCount} birds 🐔💸`, 'success');
            refreshData();
            onClose();
        } catch (err: any) {
            addToast(err.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    if (batches.length === 0) {
         return (
            <Modal isOpen={true} onClose={onClose} title="Record Sale">
                <p className="text-brand-text-soft text-center">You have no active batches to sell from.</p>
                 <motion.button whileTap={{scale:0.95}} onClick={onClose} className="mt-4 w-full bg-brand-accent text-white py-3 rounded-2xl font-bold">Close</motion.button>
            </Modal>
        );
    }

    return (
        <Modal isOpen={true} onClose={onClose} title="Record Sale">
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-brand-text-soft -mt-2 mb-2">Record a sale to update live birds.</p>
                <FormField label="Batch *">
                    <select value={selectedBatch} onChange={e => setSelectedBatch(e.target.value)} className={inputClasses}>
                        {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </FormField>
                <FormField label="Birds Sold (count) *">
                    <input type="number" min="0" value={saleCount} onChange={e => setSaleCount(e.target.value)} required className={inputClasses}/>
                </FormField>
                <FormField label="Total Weight Sold (kg) *">
                    <input type="number" step="0.1" min="0" value={saleWeightKg} onChange={e => setSaleWeightKg(e.target.value)} required className={inputClasses}/>
                </FormField>
                 <FormField label="Price per kg (₹, optional)">
                    <input type="number" step="0.01" min="0" value={salePricePerKg} onChange={e => setSalePricePerKg(e.target.value)} className={inputClasses}/>
                </FormField>
                <motion.button whileTap={{scale: 0.95}} type="submit" disabled={isLoading} className="w-full bg-brand-accent text-white py-3.5 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all duration-300 shadow-lg shadow-brand-accent/30 disabled:bg-gray-400 disabled:shadow-none mt-2">
                    {isLoading ? 'Saving...' : 'Save Sale'}
                </motion.button>
            </form>
        </Modal>
    );
}