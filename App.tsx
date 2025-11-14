import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { getCurrentUser, logoutLocal } from './services/localAuth';
import type { Profile, Batch } from './types';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Batches from './components/Batches';
import GCPage from './components/GCPage';
import SettingsBackup from './components/SettingsBackup';
import BatchDetail from './components/BatchDetail';
import AddBatchModal from './components/AddBatchModal';
import AddDailyRecordModal from './components/AddDailyRecordModal';
import AddFeedPurchaseModal from './components/AddFeedPurchaseModal';
import AddSaleModal from './components/AddSaleModal';
import CloseBatchModal from './components/CloseBatchModal';
import { ToastProvider } from './contexts/ToastContext';
import { AnimatePresence } from 'framer-motion';


export type Page = 'home' | 'batches' | 'stats' | 'profile';
export type ModalType = 'addBatch' | 'addRecord' | 'addPurchase' | 'addSale' | 'closeBatch' | null;

interface AppContextType {
  user: Profile | null;
  openModal: (modal: ModalType, batch?: Batch) => void;
  closeModal: () => void;
  refreshData: () => void;
  viewBatch: (batchId: number) => void;
  closeBatch: (batch: Batch) => void;
  setPage: (page: Page) => void;
}

const AppContext = createContext<AppContextType | null>(null);
export const useApp = () => useContext(AppContext) as AppContextType;


const MainApp = ({ user, onLogout }: { user: Profile, onLogout: () => void }) => {
  const [page, setPage] = useState<Page>('home');
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [dataVersion, setDataVersion] = useState(0);
  const [viewingBatchId, setViewingBatchId] = useState<number | null>(null);
  const [activeBatch, setActiveBatch] = useState<Batch | null>(null);

  const refreshData = useCallback(() => setDataVersion(v => v + 1), []);
  
  const openModal = (modal: ModalType, batch?: Batch) => {
    setActiveModal(modal);
    if(batch) {
        setActiveBatch(batch);
    }
  }
  const closeModal = () => {
      setActiveModal(null);
      setActiveBatch(null);
  }

  const viewBatch = (batchId: number) => setViewingBatchId(batchId);
  const closeBatch = (batch: Batch) => {
      setActiveBatch(batch);
      openModal('closeBatch');
  }
  const backToBatches = () => setViewingBatchId(null);

  const renderPage = () => {
    if (viewingBatchId) {
      return <BatchDetail batchId={viewingBatchId} onBack={backToBatches} />;
    }
    switch (page) {
      case 'home': return <Dashboard dataVersion={dataVersion} />;
      case 'batches': return <Batches dataVersion={dataVersion} />;
      case 'stats': return <GCPage dataVersion={dataVersion} />;
      case 'profile': return <SettingsBackup onLogout={onLogout} dataVersion={dataVersion} />;
      default: return <Dashboard dataVersion={dataVersion} />;
    }
  };

  return (
    <AppContext.Provider value={{ user, openModal, closeModal, refreshData, viewBatch, closeBatch, setPage }}>
        <Layout activePage={page} setPage={setPage} showBackButton={!!viewingBatchId} onBack={backToBatches} dataVersion={dataVersion}>
          {renderPage()}
        </Layout>

        <AnimatePresence>
            {activeModal === 'addBatch' && <AddBatchModal onClose={closeModal} />}
            {activeModal === 'addRecord' && <AddDailyRecordModal onClose={closeModal} />}
            {activeModal === 'addPurchase' && <AddFeedPurchaseModal onClose={closeModal} />}
            {activeModal === 'addSale' && <AddSaleModal onClose={closeModal} />}
            {activeModal === 'closeBatch' && activeBatch && <CloseBatchModal batch={activeBatch} onClose={closeModal} />}
        </AnimatePresence>
    </AppContext.Provider>
  )
}


function App() {
    const [user, setUser] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    const checkUser = useCallback(async () => {
        try {
            setLoading(true);
            const currentUser = await getCurrentUser();
            setUser(currentUser);
        } catch (error) {
            console.error("Failed to check user session:", error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        checkUser();
    }, [checkUser]);

    const onLogout = async () => {
        await logoutLocal();
        setUser(null);
        window.location.reload(); 
    };
    
    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-brand-bg-start">
                <div className="text-brand-text-main">Loading My Poultry Pro...</div>
            </div>
        );
    }
    
    return (
      <ToastProvider>
        {!user ? (
            <Auth onLoginSuccess={checkUser} />
        ) : (
            <MainApp user={user} onLogout={onLogout} />
        )}
      </ToastProvider>
    );
}

export default App;