import React from 'react';
import { motion } from 'framer-motion';
import { FeedSiloIcon } from '../common/Icons';

interface FeedStockCardProps {
    feedStock: { [key: string]: number };
}

export default function FeedStockCard({ feedStock }: FeedStockCardProps) {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };
    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div layout data-feed-stock="true" className="feed-stock bg-brand-surface p-4 rounded-3xl shadow-farm">
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-bold text-brand-text-strong">Feed Stock</h3>
                <div className="w-8 h-8 opacity-70">
                    <FeedSiloIcon />
                </div>
            </div>
            {Object.keys(feedStock).length === 0 ? (
                <div className="text-brand-text-soft text-center py-4">No feed data yet.</div>
            ) : (
                <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-3"
                >
                    {Object.entries(feedStock).map(([type, bags]) => {
                        const isLow = bags < 5;
                        return (
                            <motion.div key={type} variants={itemVariants} className={`p-3 rounded-2xl ${isLow ? 'bg-danger-bg' : 'bg-brand-accent-light'}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className={`w-2.5 h-2.5 rounded-full mr-2.5 ${isLow ? 'bg-status-watch' : 'bg-status-good'}`}></div>
                                        <span className="capitalize font-semibold text-brand-text-strong">{type}</span>
                                    </div>
                                    <div className={`font-bold text-xl ${isLow ? 'text-status-watch' : 'text-brand-text-strong'}`}>
                                        {Math.max(0, Math.round(bags * 100) / 100)}
                                        <span className="text-sm ml-1 text-brand-text-soft">bags</span>
                                    </div>
                                </div>
                                {isLow && <div className="text-xs text-status-watch mt-1 pl-5">Stock is low! Consider purchasing more.</div>}
                            </motion.div>
                        );
                    })}
                </motion.div>
            )}
        </motion.div>
    );
}