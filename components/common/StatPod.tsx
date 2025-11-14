import React from 'react';
import { motion } from 'framer-motion';
import NumberCounter from './NumberCounter';
import { LiveBirdIcon, MortalityIcon, FeedUsedIcon, FCRIcon } from './Icons';

interface StatCardProps {
    label: string;
    value: number | null;
    subValue?: string;
    decimals?: number;
    iconType: 'chick' | 'mortality' | 'feedBag' | 'chart';
    status?: 'good' | 'bad' | 'neutral';
    emptyText?: string;
}

export default function StatPod({ 
    label, value, subValue, decimals = 0, iconType,
    status = 'neutral',
    emptyText,
}: StatCardProps) {
    
    const statusTextClass = {
        good: 'text-status-good',
        bad: 'text-status-watch',
        neutral: 'text-brand-text-strong'
    };

    const renderIcon = () => {
        const iconContainerClass = "w-12 h-12";
        switch(iconType) {
            case 'chick': return <div className={iconContainerClass}><LiveBirdIcon/></div>;
            case 'mortality': return <div className={iconContainerClass}><MortalityIcon/></div>;
            case 'feedBag': return <div className={iconContainerClass}><FeedUsedIcon/></div>;
            case 'chart': return <div className={iconContainerClass}><FCRIcon/></div>;
            default: return null;
        }
    }
    
    return (
        <motion.div
            whileTap={{ scale: 0.97 }}
            className="metric-card bg-brand-surface p-3 rounded-3xl flex flex-col justify-between h-[120px] shadow-farm"
        >
          {renderIcon()}
            
          <div>
              <p className="card-title text-sm font-semibold text-brand-text-soft whitespace-nowrap text-ellipsis overflow-hidden">{label}</p>
               <div className="flex items-baseline gap-2">
                  <div className={`card-value text-2xl font-bold ${statusTextClass[status]}`}>
                      {value !== null && value !== undefined && value > 0 ? (
                          <NumberCounter to={value} decimals={decimals} />
                      ) : (
                          <span className="text-xl text-brand-text-soft">{emptyText || (value === 0 ? '0' : '—')}</span>
                      )}
                  </div>
                  {subValue && (
                      <p className="text-sm font-medium text-brand-text-soft">{subValue}</p>
                  )}
               </div>
          </div>
        </motion.div>
    );
}