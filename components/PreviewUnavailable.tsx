
import React from 'react';
import { motion } from 'framer-motion';

interface PreviewUnavailableProps {
  onContinueLimited: () => void;
}

export default function PreviewUnavailable({ onContinueLimited }: PreviewUnavailableProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-full flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="bg-brand-surface p-8 rounded-3xl shadow-farm max-w-md text-center mx-4"
      >
        <h2 className="text-2xl font-bold text-brand-text-strong">Feature Unavailable in Preview</h2>
        <p className="mt-3 text-brand-text-soft">
          This feature requires browser capabilities like file downloads which are restricted in this preview environment.
        </p>
        <p className="mt-2 text-brand-text-soft">
            For the full experience, please open the app in a new browser tab.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <motion.button 
            whileTap={{scale:0.95}}
            className="px-5 py-2.5 bg-brand-accent text-white rounded-2xl font-bold hover:bg-opacity-90 transition-colors shadow-lg shadow-brand-accent/30" 
            onClick={() => window.open(window.location.href, '_blank')}
          >
            Open in New Tab
          </motion.button>
          <motion.button 
            whileTap={{scale:0.95}}
            className="px-5 py-2.5 border-2 border-brand-accent text-brand-accent rounded-2xl font-bold hover:bg-brand-accent/10 transition-colors" 
            onClick={onContinueLimited}
          >
            Continue with Limits
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}