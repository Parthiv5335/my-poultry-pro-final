import React, { useEffect, useState, useMemo } from 'react';
import { getBatches, getDailyRecords } from '../services/db';
import type { Batch, DailyRecord } from '../types';
import BatchListItem from './batches/BatchRow';
import { useApp } from '../App';
import { AnimatePresence, motion } from 'framer-motion';
import { SearchIcon } from './common/Icons';
import EmptyState from './common/EmptyState';

type FilterType = 'All' | 'Active' | 'Closed';

export default function Batches({ dataVersion }: { dataVersion: number }) {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [records, setRecords] = useState<DailyRecord[]>([]);
    const [filter, setFilter] = useState<FilterType>('Active');
    const [searchTerm, setSearchTerm] = useState('');
    const { openModal, user, viewBatch, setPage } = useApp();

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            try {
                const [b, r] = await Promise.all([
                    getBatches(user.phone), 
                    getDailyRecords(user.phone),
                ]);
                setBatches(b.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()));
                setRecords(r);
            } catch (error) {
                console.error("Failed to fetch batch data:", error);
            }
        };
        fetchData();
    }, [dataVersion, user]);

    const filteredBatches = useMemo(() => {
        return batches
            .filter(b => {
                if (filter === 'All') return true;
                if (filter === 'Active') return b.status === 'active';
                if (filter === 'Closed') return b.status === 'closed';
                return false;
            })
            .filter(b => b.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [batches, filter, searchTerm]);
    
    const handleEmptyAction = () => {
        setPage('home');
        setTimeout(() => openModal('addBatch'), 50);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center bg-brand-surface rounded-2xl shadow-farm focus-within:ring-2 ring-inset focus-within:ring-brand-accent transition-shadow">
                <div className="pl-4 text-brand-text-soft pointer-events-none">
                    <SearchIcon />
                </div>
                <input
                    type="text"
                    placeholder="Search batches..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-2 pr-4 py-3 border-none bg-transparent rounded-r-2xl focus:outline-none text-brand-text-strong"
                />
            </div>

            <div className="flex space-x-2 p-1.5 bg-brand-accent-light/50 rounded-2xl">
                {(['Active', 'Closed', 'All'] as FilterType[]).map(f => (
                    <button 
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`relative w-full text-center py-2 text-sm font-bold rounded-xl transition-colors ${
                            filter === f ? 'text-white' : 'text-brand-text-soft hover:bg-brand-surface/50'
                        }`}
                    >
                       {filter === f && (
                            <motion.div
                                layoutId="filter-bubble"
                                className="absolute inset-0 bg-brand-accent rounded-xl"
                                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            />
                       )}
                       <span className="relative z-10">{f}</span>
                    </button>
                ))}
            </div>
            
            <div className="space-y-4 relative">
                 <AnimatePresence>
                    {filteredBatches.length > 0 ? (
                        filteredBatches.map(batch => (
                           <motion.div key={batch.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => viewBatch(batch.id)} className="cursor-pointer">
                             <BatchListItem batch={batch} records={records} />
                           </motion.div>
                        ))
                    ) : (
                       <EmptyState
                          message={searchTerm ? "No Matches Found" : "Let's start your first flock."}
                          description={searchTerm ? "Try a different name or filter." : "Create a new batch from the Dashboard to begin tracking."}
                          actionText="Create First Batch"
                          onAction={handleEmptyAction}
                        />
                    )}
                 </AnimatePresence>
            </div>
        </div>
    );
}