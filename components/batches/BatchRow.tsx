import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Batch, DailyRecord } from '../../types';
import Lottie from 'lottie-react';

// Fix: Defined the missing BatchListItemProps interface.
interface BatchListItemProps {
    batch: Batch;
    records: DailyRecord[];
}

export default function BatchListItem({ batch, records }: BatchListItemProps) {
    const { day } = useMemo(() => {
        let dayCount: number | string = '-';
        if (batch.status === 'active') {
            const startDate = new Date(batch.startDate);
            const today = new Date();
            const diffTime = Math.max(0, today.getTime() - startDate.getTime());
            dayCount = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
        }
        return { day: dayCount };
    }, [batch]);

    const getPerformanceBadge = () => {
        if(batch.status === 'closed') return { label: 'Closed', bg: 'bg-brand-accent-light/50', text: 'text-brand-text-soft' };
        
        const batchRecords = records.filter(r => r.batchId === batch.id);
        const mort = batchRecords.filter(r=>r.type === 'daily').reduce((sum, r) => sum + (r.mortality || 0), 0);
        const mortRate = batch.initialCount > 0 ? (mort / batch.initialCount) * 100 : 0;
        
        if (mortRate < 3) return { label: 'Excellent', bg: 'bg-status-excellent/10', text: 'text-status-excellent' };
        if (mortRate <= 5) return { label: 'Good', bg: 'bg-status-good/10', text: 'text-status-good' };
        return { label: 'Watch', bg: 'bg-status-watch/10', text: 'text-status-watch' };
    };

    const performanceBadge = getPerformanceBadge();

    return (
        <motion.div
            layout
            whileTap={{ scale: 0.98 }}
            className="bg-brand-surface p-3 rounded-2xl shadow-farm flex items-center gap-4 transition-all duration-300"
        >
            <div className="w-16 h-16 rounded-xl bg-brand-accent-light flex-shrink-0">
                <Lottie path="/lottie/bird_flap.json" />
            </div>
            <div className="flex-grow">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg text-brand-text-strong">{batch.name}</h3>
                     <div className={`text-xs font-bold px-2 py-1 rounded-md ${performanceBadge.bg} ${performanceBadge.text}`}>
                        {performanceBadge.label}
                    </div>
                </div>
                <p className="text-sm text-brand-text-soft">
                    {batch.initialCount} Birds • {new Date(batch.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
            </div>
        </motion.div>
    );
}