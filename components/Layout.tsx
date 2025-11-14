import React from 'react';
import type { Page } from '../App';
import { NavHomeIcon, NavBatchesIcon, NavStatsIcon, NavProfileIcon, BackIcon } from './common/Icons';
import { motion } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
  activePage: Page;
  setPage: (page: Page) => void;
  showBackButton?: boolean;
  onBack?: () => void;
  dataVersion: number; // Keep for re-renders, although unused in layout
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full h-full text-xs transition-colors duration-200 focus:outline-none ${isActive ? 'text-brand-accent' : 'text-brand-text-soft'
        }`}
      aria-label={label}
    >
      {icon}
      <span className="mt-1 font-semibold">{label}</span>
    </button>
  );
};

const Header: React.FC<{
  page: Page;
  showBackButton?: boolean;
  onBack?: () => void;
}> = ({ page, showBackButton, onBack }) => {
  const pageTitles: Record<Page, string> = {
    home: 'Dashboard',
    batches: 'My Batches',
    stats: 'Growth Calculator',
    profile: 'Profile & Settings'
  };

  return (
    <header className="fixed top-0 left-0 right-0 max-w-lg mx-auto bg-brand-bg/80 backdrop-blur-md z-10 h-16 flex items-center px-4">
      {showBackButton && onBack ? (
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="p-2 -ml-2 text-brand-text-strong">
          <BackIcon />
        </motion.button>
      ) : <div className="w-8" />}
      <h1 className="flex-grow text-center text-xl font-bold capitalize text-brand-text-strong">
        {showBackButton ? 'Batch Details' : pageTitles[page]}
      </h1>
      <div className="w-8" />
    </header>
  );
};

const Layout: React.FC<LayoutProps> = ({ children, activePage, setPage, showBackButton, onBack }) => {
  const isHomePage = activePage === 'home' && !showBackButton;

  return (
    <div className="h-screen w-full max-w-lg mx-auto flex flex-col font-sans overflow-hidden bg-brand-bg">
      {!isHomePage && (
        <Header
          page={activePage}
          showBackButton={showBackButton}
          onBack={onBack}
        />
      )}

      <main className={`flex-grow overflow-y-auto ${isHomePage ? 'overflow-hidden' : 'p-4 pt-20 pb-24'}`}>
        <motion.div
          key={activePage + (showBackButton ? 'detail' : 'page')}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={isHomePage ? 'h-full' : ''}
        >
          {children}
        </motion.div>
      </main>

      {!showBackButton && (
        <nav className="bottom-nav fixed bottom-0 left-0 right-0 max-w-lg mx-auto h-20 bg-brand-surface/80 backdrop-blur-md border-t border-brand-bg">
          <div className="flex justify-around h-full">
            <NavItem label="Home" icon={<NavHomeIcon isActive={activePage === 'home'} />} isActive={activePage === 'home'} onClick={() => setPage('home')} />
            <NavItem label="Batches" icon={<NavBatchesIcon isActive={activePage === 'batches'} />} isActive={activePage === 'batches'} onClick={() => setPage('batches')} />
            <NavItem label="Stats" icon={<NavStatsIcon isActive={activePage === 'stats'} />} isActive={activePage === 'stats'} onClick={() => setPage('stats')} />
            <NavItem label="Profile" icon={<NavProfileIcon isActive={activePage === 'profile'} />} isActive={activePage === 'profile'} onClick={() => setPage('profile')} />
          </div>
        </nav>
      )}
    </div>
  );
}
export default Layout;