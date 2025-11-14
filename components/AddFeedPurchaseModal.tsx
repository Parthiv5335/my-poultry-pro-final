
import React, { useState } from 'react';
import Modal from './common/Modal';
import { addFeedPurchase } from '../services/db';
import { useApp } from '../App';
import { useToast } from '../hooks/useToast';
import { motion } from 'framer-motion';

interface AddFeedPurchaseModalProps {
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

export default function AddFeedPurchaseModal({ onClose }: AddFeedPurchaseModalProps) {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [feedType, setFeedType] = useState('Starter');
    const [bags, setBags] = useState('');
    const [pricePerBag, setPricePerBag] = useState('');
    const [supplier, setSupplier] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { refreshData, user } = useApp();
    const { addToast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !feedType || !bags) {
            addToast('Please fill all required fields.', 'error');
            return;
        }

        if (!user) {
            addToast('You must be logged in.', 'error');
            return;
        }
        
        setIsLoading(true);
        try {
            await addFeedPurchase(user.phone, {
                date,
                feedType,
                bags: Number(bags),
                pricePerBag: pricePerBag ? Number(pricePerBag) : null,
                supplier,
            });
            addToast('Feed purchase added! 🌾', 'success');
            refreshData();
            onClose();
        } catch (err: any) {
            addToast(err.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={true} onClose={onClose} title="Add Feed Purchase">
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-brand-text-soft -mt-2 mb-2">Track stock to improve FCR predictions.</p>
                <FormField label="Purchase Date">
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputClasses}/>
                </FormField>
                <FormField label="Feed Type">
                    <select value={feedType} onChange={e => setFeedType(e.target.value)} className={inputClasses}>
                        <option>Pre-starter</option>
                        <option>Starter</option>
                        <option>Finisher</option>
                    </select>
                </FormField>
                <FormField label="Number of Bags">
                    <input type="number" min="0" value={bags} onChange={e => setBags(e.target.value)} required className={inputClasses}/>
                </FormField>
                 <FormField label="Price per Bag (₹, Optional)">
                    <input type="number" min="0" value={pricePerBag} onChange={e => setPricePerBag(e.target.value)} className={inputClasses}/>
                </FormField>
                 <FormField label="Supplier (Optional)">
                    <input type="text" value={supplier} onChange={e => setSupplier(e.target.value)} className={inputClasses}/>
                </FormField>
                <motion.button whileTap={{scale: 0.95}} type="submit" disabled={isLoading} className="w-full bg-brand-accent text-white py-3.5 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all duration-300 shadow-lg shadow-brand-accent/30 disabled:bg-gray-400 disabled:shadow-none mt-2">
                    {isLoading ? 'Saving...' : 'Save Purchase'}
                </motion.button>
            </form>
        </Modal>
    );
}