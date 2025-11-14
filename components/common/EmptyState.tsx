import React, { useState, useEffect } from 'react';
import Lottie from 'lottie-react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
    message: string;
    description: string;
    actionText: string;
    onAction: () => void;
}

export default function EmptyState({ message, description, actionText, onAction }: EmptyStateProps) {
    const [animation, setAnimation] = useState(null);
    
    useEffect(() => {
        fetch('/lottie/bird_flap.json')
            .then(res => res.json())
            .then(data => {
                setAnimation(data);
            })
            .catch(err => console.error("Failed to load empty state animation", err));
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-10 px-4 flex flex-col items-center justify-center"
        >
            <div className="w-48 h-48 -mb-8">
                {animation && <Lottie animationData={animation} loop={true} />}
            </div>
            <div className="bg-brand-surface/80 backdrop-blur-sm p-6 rounded-3xl shadow-farm w-full max-w-sm">
                <h3 className="text-lg font-bold text-brand-text-strong">{message}</h3>
                <p className="mt-1 text-sm text-brand-text-soft max-w-xs mx-auto">{description}</p>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onAction}
                    className="mt-6 px-6 py-3 bg-brand-accent text-white font-bold rounded-2xl shadow-lg shadow-brand-accent/30 hover:bg-opacity-90 transition"
                >
                    {actionText}
                </motion.button>
            </div>
        </motion.div>
    );
}