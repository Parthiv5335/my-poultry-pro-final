
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloseIcon } from './Icons';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-brand-text-strong/30 backdrop-blur-md z-[90] flex items-end sm:items-center justify-center p-4"
        >
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-brand-bg rounded-t-3xl sm:rounded-3xl shadow-farm w-full max-w-md max-h-[90vh] flex flex-col"
          >
            <header className="p-4 border-b border-brand-accent-light flex justify-between items-center flex-shrink-0">
                <h2 className="text-xl font-bold text-brand-text-strong">{title}</h2>
                <motion.button whileTap={{scale:0.9}} onClick={onClose} className="p-2 rounded-full text-brand-text-soft hover:bg-brand-accent-light">
                    <CloseIcon />
                </motion.button>
            </header>
            <div className="p-6 overflow-y-auto">
                {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export default Modal;