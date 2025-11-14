import React, { useState } from 'react';
import Modal from './common/Modal';
import { addBatch } from '../services/db';
import { useApp } from '../App';
import { useToast } from '../hooks/useToast';
import { motion } from 'framer-motion';

interface AddBatchModalProps {
    onClose: () => void;
}

const inputClasses = "mt-1 w-full p-3 bg-brand-accent-light/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-accent text-brand-text-strong shadow-farm-inner";

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> & {label: string, isTextArea?: boolean}> = ({label, isTextArea, ...props}) => (
    <div>
        <label className="block text-sm font-bold text-brand-text-soft">{label}</label>
        {isTextArea ? (
            <textarea {...props as React.TextareaHTMLAttributes<HTMLTextAreaElement>} rows={3} className={inputClasses}/>
        ) : (
            <input {...props as React.InputHTMLAttributes<HTMLInputElement>} className={inputClasses}/>
        )}
    </div>
);

export default function AddBatchModal({ onClose }: AddBatchModalProps) {
    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [initialCount, setInitialCount] = useState('');
    const [initialFeedBags, setInitialFeedBags] = useState('');
    const [breed, setBreed] = useState('');
    const [notes, setNotes] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { refreshData, user } = useApp();
    const { addToast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !startDate || !initialCount) {
            addToast('Please fill all required fields.', 'error');
            return;
        }

        if (!user) {
            addToast('You must be logged in to create a batch.', 'error');
            return;
        }
        
        setIsLoading(true);
        try {
            await addBatch(user.phone, {
                name,
                startDate,
                initialCount: Number(initialCount),
                initialFeedBags: Number(initialFeedBags) || 0,
                breed,
                notes,
                status: 'active'
            });
            addToast('New batch created 🌱', 'success');
            refreshData();
            onClose();
        } catch (err: any) {
            addToast(err.message || 'Failed to create batch.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const isFormValid = name && startDate && initialCount;

    return (
        <Modal isOpen={true} onClose={onClose} title="Create New Batch">
            <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-sm text-brand-text-soft -mt-2 mb-2">Start a new cycle by adding a batch of birds.</p>
                <InputField label="Batch Name *" type="text" value={name} onChange={e => setName(e.target.value)} required />
                <InputField label="Start Date *" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
                <InputField label="Housed Bird Count *" type="number" value={initialCount} onChange={e => setInitialCount(e.target.value)} required />
                <InputField label="Initial Feed Bags (optional)" type="number" value={initialFeedBags} onChange={e => setInitialFeedBags(e.target.value)} />
                <InputField label="Breed (Optional)" type="text" value={breed} onChange={e => setBreed(e.target.value)} />
                <InputField label="Notes (Optional)" value={notes} onChange={e => setNotes(e.target.value)} isTextArea />

                <motion.button whileTap={{scale: 0.95}} type="submit" disabled={!isFormValid || isLoading} className="w-full bg-brand-accent text-white py-3.5 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all duration-300 shadow-lg shadow-brand-accent/30 disabled:bg-gray-400 disabled:shadow-none mt-2">
                    {isLoading ? 'Creating...' : 'Create Batch'}
                </motion.button>
            </form>
        </Modal>
    );
}