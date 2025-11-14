import React from 'react';
import { motion } from 'framer-motion';

interface QuickActionButtonProps {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({ label, icon, onClick }) => (
    <motion.div
        whileTap={{ scale: 0.95 }}
        className="flex-1"
        onClick={onClick}
    >
        <div className="bg-brand-accent-light rounded-2xl flex flex-col items-center justify-center p-3 text-center h-full shadow-farm cursor-pointer aspect-square transition-all hover:bg-brand-accent/20">
            <div className="w-8 h-8 text-brand-accent">{icon}</div>
            <span className="text-xs font-bold text-brand-text-strong mt-1.5">{label}</span>
        </div>
    </motion.div>
);

export default QuickActionButton;
