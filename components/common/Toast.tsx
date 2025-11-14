
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CloseIcon } from './Icons';
import type { ToastType } from '../../types';
import Lottie from 'lottie-react';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

const toastVariants = {
  initial: { opacity: 0, y: 50, scale: 0.9 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 25 } },
  exit: { opacity: 0, y: 20, scale: 0.9, transition: { duration: 0.2 } },
};

const toastStyles: Record<ToastType, string> = {
  success: 'bg-success text-white',
  error: 'bg-danger text-white',
  info: 'bg-brand-text-strong text-white',
};

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const [chickAnim, setChickAnim] = useState(null);

  useEffect(() => {
    if (type === 'success') {
      fetch('/lottie/stat_bird.json').then(res => res.json()).then(setChickAnim);
    }
  }, [type]);
  
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      variants={toastVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      layout
      className={`flex items-center w-full max-w-sm p-2 pl-4 rounded-full shadow-farm ${toastStyles[type]}`}
    >
      {type === 'success' && chickAnim && (
        <div className="w-10 h-10 -ml-2 mr-1">
            <Lottie animationData={chickAnim} loop autoplay />
        </div>
      )}
      <div className="flex-1 text-sm font-semibold">{message}</div>
      <button onClick={onClose} className="ml-3 mr-1 p-2 rounded-full hover:bg-black/10">
        <CloseIcon />
      </button>
    </motion.div>
  );
}

export default Toast;