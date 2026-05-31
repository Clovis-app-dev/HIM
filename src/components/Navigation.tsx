/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Scale, BookOpen, Compass, Target, Award } from 'lucide-react';
import { motion } from 'motion/react';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  overallCompletion: number; // 0 to 100
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab, overallCompletion }) => {
  const tabs = [
    { id: 'balance', label: 'La Balance', icon: Scale, colors: 'text-amber-450 hover:text-amber-400' },
    { id: 'journal', label: 'Journal', icon: BookOpen, colors: 'text-sky-400 hover:text-sky-300' },
    { id: 'skills', label: 'Arbre', icon: Compass, colors: 'text-emerald-400 hover:text-emerald-300' },
    { id: 'projection', label: 'Projection', icon: Target, colors: 'text-indigo-400 hover:text-indigo-300' },
    { id: 'secret', label: 'Secret 100%', icon: Award, colors: 'text-violet-400 hover:text-violet-300' }
  ];

  return (
    <footer className="w-full bg-[#0d0d0d] border-t border-neutral-900/60 pb-safe shadow-[0_-10px_25px_-5px_rgba(0,0,0,0.8)] z-30" id="him-footer-nav">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-4" id="navigation-root-container">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isSecretLocked = tab.id === 'secret' && overallCompletion < 100;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center w-14 h-12 transition-all duration-300 touch-manipulation focus:outline-none"
              id={`nav-tab-btn-${tab.id}`}
              title={tab.label}
            >
              {/* Highlight background pill */}
              {isActive && (
                <motion.span
                  layoutId="activeTabPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 mx-auto w-10 h-8 rounded-full bg-neutral-900/40 border border-neutral-800/50 -translate-y-0.5 z-0"
                />
              )}

              {/* Icon & Locked Badge */}
              <div className="relative z-10 flex flex-col items-center select-none" id={`tab-content-wrapper-${tab.id}`}>
                <Icon
                  size={20}
                  className={`transition-colors duration-200 ${
                    isActive
                      ? 'text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.25)]'
                      : isSecretLocked 
                        ? 'text-neutral-700' 
                        : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                />
                <span
                  className={`text-[9px] font-medium mt-1 tracking-tight select-none transition-colors duration-200 ${
                    isActive 
                      ? 'text-neutral-100 font-semibold' 
                      : isSecretLocked 
                        ? 'text-neutral-700'
                        : 'text-neutral-500'
                  }`}
                >
                  {tab.id === 'secret' && isSecretLocked ? '🔒 Secret' : tab.label}
                </span>

                {/* completion progress badge on secret tab */}
                {tab.id === 'secret' && !isSecretLocked && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </footer>
  );
};
