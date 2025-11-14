
import React from 'react';
import { motion } from 'framer-motion';
import { PlusIcon } from './Icons';

interface AddButtonProps {
    onClick: () => void;
    className?: string;
}

export default function AddButton({ onClick, className = '' }: AddButtonProps) {
    return (
        <motion.button
            onClick={onClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`fixed bottom-24 right-6 bg-brand-primary text-white w-16 h-16 rounded-full flex items-center justify-center shadow-lg z-30 ${className}`}
            aria-label="Add new item"
        >
            <PlusIcon />
        </motion.button>
    );
}