import React, { useState, useEffect } from 'react';
import { calculateGC } from '../utils/calculations';
import { getBatches, getGCSettings } from '../services/db';
import type { Batch, GCResult, GCSettings } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../App';
import Lottie from 'lottie-react';
import EmptyState from './common/EmptyState';

const inputClasses = "w-full p-3 bg-brand-accent-light/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-accent text-brand-text-strong shadow-farm-inner";

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & {label: string}> = ({label, ...props}) => (
    <div>
        <label className="block text-sm font-bold text-brand-text-soft mb-1">{label}</label>
        <input {...props} className={inputClasses}/>
    </div>
);

const ResultLine: React.FC<{label:string, value:string|number, isPrimary?: boolean}> = ({label, value, isPrimary=false}) => (
  <div className={`flex justify-between items-center text-sm ${isPrimary ? 'font-bold' : ''}`}>
    <span className={isPrimary ? "text-brand-text-strong" : "text-brand-text-soft"}>{label}</span>
    <span className={isPrimary ? "text-brand-accent" : "text-brand-text-strong"}>{value}</span>
  </div>
);

const ResultCard: React.FC<{ result: GCResult }> = ({ result }) => {
    const [coinAnim, setCoinAnim] = useState(null);

    useEffect(() => {
        fetch('/lottie/coin_rise.json').then(res => res.json()).then(setCoinAnim);
    }, []);

    return (
        <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="mt-6 p-4 bg-brand-bg rounded-3xl"
        >
            <div className="flex justify-between items-start">
                <h3 className="text-lg font-bold text-brand-text-strong mb-4">Calculation Results</h3>
                <div className="w-20 h-20 -mt-8 -mr-2">
                    {coinAnim && <Lottie animationData={coinAnim} loop autoplay />}
                </div>
            </div>
        
            <div className="p-4 bg-success-bg rounded-2xl -mt-6">
                <div className="font-bold text-success text-center">Total Receivable (after 1% TDS)</div>
                <div className="text-4xl font-bold text-success text-center">₹{result.bankAmountAfterTds.toLocaleString('en-IN')}</div>
            </div>

            <div className="mt-4 p-4 bg-brand-surface rounded-2xl shadow-farm space-y-2">
                <ResultLine label="Final Raising Cost / kg" value={`₹${result.finalRaisingCostPerKg}`} isPrimary />
                <ResultLine label="Total Receivable (pre-TDS)" value={`₹${result.totalReceivable.toLocaleString('en-IN')}`} />
                <hr className="my-2 border-brand-accent-light"/>
                <ResultLine label="Production Cost / kg" value={`₹${result.totalCostPerKg}`} />
                <ResultLine label="Efficiency Bonus / kg" value={`₹${result.efficiencyBonusPerKg}`} />
            </div>
            
            <div className="mt-4 p-4 bg-brand-surface rounded-2xl shadow-farm space-y-2">
              <h4 className="text-sm font-bold text-brand-text-soft mb-1">Cost Breakdown (per kg)</h4>
              <ResultLine label="Chick Cost" value={`₹${result.chickCostPerKg}`} />
              <ResultLine label="Feed Cost" value={`₹${result.feedCostPerKg}`} />
              <ResultLine label="Admin Cost" value={`₹${result.adminCostPerKg}`} />
              <ResultLine label="Medicine Cost" value={`₹${result.medicineCostPerKg}`} />
            </div>
        </motion.div>
    );
};

const CalculatorView = () => {
  const [inputs, setInputs] = useState({ housedBirds: '', totalSoldWeight: '', totalFeedBags: '', medicineTotal: '' });
  const [settings, setSettings] = useState<GCSettings | null>(null);
  const [result, setResult] = useState<GCResult | null>(null);
  const { user } = useApp();

  useEffect(() => {
    if (user) getGCSettings(user.phone).then(setSettings);
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputs(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };
  
  const onCalculate = () => {
    if (Number(inputs.totalSoldWeight) <= 0 || !settings) {
      alert('Total Weight (kg) must be greater than zero.');
      return;
    }
    
    const out = calculateGC({
      housedBirds: Number(inputs.housedBirds),
      totalSoldWeight: Number(inputs.totalSoldWeight),
      totalFeedBags: Number(inputs.totalFeedBags),
      medicineTotal: Number(inputs.medicineTotal) || 0,
      settings,
    });
    setResult(out);
  };

  if (!settings) return <div className="text-center p-4">Loading settings...</div>;

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} className="bg-brand-surface p-4 rounded-3xl shadow-farm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Housed Birds" name="housedBirds" type="number" value={inputs.housedBirds} onChange={handleChange} />
          <InputField label="Total Sold Weight (kg)" name="totalSoldWeight" type="number" value={inputs.totalSoldWeight} onChange={handleChange} />
          <InputField label="Total Feed Bags Used" name="totalFeedBags" type="number" value={inputs.totalFeedBags} onChange={handleChange} />
          <InputField label="Medicine Total (₹)" name="medicineTotal" type="number" value={inputs.medicineTotal} onChange={handleChange} placeholder="0" />
      </div>
      <motion.button whileTap={{scale:0.95}} onClick={onCalculate} className="mt-4 w-full bg-brand-accent text-white py-3.5 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all duration-300 shadow-lg shadow-brand-accent/30">
        Calculate GC
      </motion.button>
      <AnimatePresence>
        {result && <ResultCard result={result} />}
      </AnimatePresence>
    </motion.div>
  )
}

const ReportsView: React.FC<{batches: Batch[], onRecalculate: (batch: Batch) => void}> = ({ batches, onRecalculate }) => {
    const closedBatches = batches.filter(b => b.status === 'closed' && b.gcResult).sort((a, b) => new Date(b.closedAt!).getTime() - new Date(a.closedAt!).getTime());

    if (closedBatches.length === 0) {
        return (
            <EmptyState
              message="No Reports Found"
              description="Close a batch from the 'My Batches' screen to generate your first GC report."
              actionText="Go to My Batches"
              onAction={() => {}} // This should ideally navigate
            />
        );
    }

    return (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-4">
            {closedBatches.map(batch => (
                <div key={batch.id} className="bg-brand-surface p-4 rounded-3xl shadow-farm">
                    <h3 className="font-bold text-brand-text-strong">{batch.name}</h3>
                    <p className="text-sm text-brand-text-soft">Closed on {new Date(batch.closedAt!).toLocaleDateString()}</p>
                    {batch.gcResult && <ResultCard result={batch.gcResult} />}
                </div>
            ))}
        </motion.div>
    )
}

export default function GCPage({ dataVersion }: { dataVersion: number }) {
  const [view, setView] = useState<'reports' | 'calculator'>('reports');
  const [batches, setBatches] = useState<Batch[]>([]);
  const { user } = useApp();

  useEffect(() => {
    const fetchBatches = async () => {
        if(user) setBatches(await getBatches(user.phone));
    }
    fetchBatches();
  }, [user, dataVersion]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <div className="flex space-x-2 p-1.5 bg-brand-accent-light/50 rounded-2xl">
          <button onClick={() => setView('reports')} className={`relative w-full text-center py-2.5 text-sm font-bold rounded-xl transition-colors ${view === 'reports' ? 'text-white' : 'text-brand-text-soft hover:bg-brand-surface/50'}`}>
              {view === 'reports' && <motion.div layoutId="gc-view-bubble" className="absolute inset-0 bg-brand-accent rounded-xl" transition={{ type: 'spring', stiffness: 300, damping: 25 }} />}
              <span className="relative z-10">My Reports</span>
          </button>
          <button onClick={() => setView('calculator')} className={`relative w-full text-center py-2.5 text-sm font-bold rounded-xl transition-colors ${view === 'calculator' ? 'text-white' : 'text-brand-text-soft hover:bg-brand-surface/50'}`}>
              {view === 'calculator' && <motion.div layoutId="gc-view-bubble" className="absolute inset-0 bg-brand-accent rounded-xl" transition={{ type: 'spring', stiffness: 300, damping: 25 }} />}
              <span className="relative z-10">Calculator</span>
          </button>
       </div>
       {view === 'reports' && <ReportsView batches={batches} onRecalculate={() => {}} />}
       {view === 'calculator' && <CalculatorView />}
    </div>
  );
}