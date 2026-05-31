import React from 'react';
import { Scale, Brain, BookOpen, Compass, Target } from 'lucide-react';
import { motion } from 'motion/react';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  overallCompletion: number; // 0 to 100
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab, overallCompletion }) => {
  const tabs = [
    { id: 'balance', label: 'Balance', icon: Scale },
    { id: 'focus', label: 'Focus', icon: Brain },
    { id: 'journal', label: 'Journal', icon: BookOpen },
    { id: 'skills', label: 'Piliers', icon: Compass },
    { id: 'projection', label: 'Horizon', icon: Target }
  ];

  return (
    <footer className="w-full bg-[#050505]/80 border-t border-neutral-900/40 pb-safe z-30 backdrop-blur-md" id="him-footer-nav">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-4" id="navigation-root-container">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isSecretUnlocked = overallCompletion >= 100;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center w-14 h-12 transition-all duration-200 touch-manipulation focus:outline-none"
              id={`nav-tab-btn-${tab.id}`}
              title={tab.label}
            >
              {/* Active Tab indicator background bar */}
              {isActive && (
                <motion.span
                  layoutId="activeTabIndicator"
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                  className="absolute top-0 w-8 h-0.5 bg-white rounded-full"
                />
              )}

              {/* Icon & Label */}
              <div className="relative z-10 flex flex-col items-center select-none mt-1" id={`tab-content-wrapper-${tab.id}`}>
                <Icon
                  size={18}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className={`transition-colors duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-neutral-600 hover:text-neutral-450'
                  }`}
                />
                <span
                  className={`text-[8.5px] font-sans tracking-wide mt-1 select-none transition-colors duration-200 ${
                    isActive 
                      ? 'text-neutral-200 font-bold' 
                      : 'text-neutral-600'
                  }`}
                >
                  {tab.id === 'projection' && isSecretUnlocked ? '👑 Secret' : tab.label}
                </span>

                {/* Pulse badge on Horizon if secret is unlocked and not active */}
                {tab.id === 'projection' && isSecretUnlocked && !isActive && (
                  <span className="absolute top-0 right-1 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </footer>
  );
};

