/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, Zap, Layers, RefreshCw, Smartphone, Sparkles, Sliders
} from 'lucide-react';
import { AppState } from './types';
import { loadAppState, saveAppState } from './utils/storage';

// Import subcomponents
import { Navigation } from './components/Navigation';
import { LaBalance } from './components/LaBalance';
import { JournalChronologique } from './components/JournalChronologique';
import { ArbreCompetences } from './components/ArbreCompetences';
import { Projection2Ans } from './components/Projection2Ans';
import { SprintCompanion } from './components/SprintCompanion';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('journal');
  const [state, setState] = useState<AppState | null>(null);
  const [simulatedTime, setSimulatedTime] = useState<string>('18:03');
  const [showCompanion, setShowCompanion] = useState<boolean>(false);

  // Load state from local sqflite-equivalent Storage on load
  useEffect(() => {
    const loaded = loadAppState();
    setState(loaded);

    // Dynamic clock ticking simulator for native device feel
    const updateClock = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      setSimulatedTime(`${hrs}:${mins}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000 * 30);
    return () => clearInterval(interval);
  }, []);

  if (!state) {
    return (
      <div className="w-full h-screen bg-[#080808] flex flex-col items-center justify-center font-sans">
        <RefreshCw className="text-amber-500 animate-spin mb-3" size={24} />
        <span className="text-xs text-neutral-500 uppercase tracking-widest font-mono">CHARGEMENT DE HIM MATRIX...</span>
      </div>
    );
  }

  // Calculate global completion rate of discipline quests
  const totalQuests = state.skills.reduce((acc, curr) => acc + curr.quests.length, 0);
  const completedQuests = state.skills.reduce((acc, curr) => acc + curr.quests.filter(q => q.completed).length, 0);
  const overallCompletion = totalQuests > 0 ? (completedQuests / totalQuests) * 100 : 0;

  // Global action wrapper for developer cheat/reset
  const handleSimulate100 = () => {
    const fullyCompletedSkills = state.skills.map(branch => ({
      ...branch,
      quests: branch.quests.map(quest => ({ ...quest, completed: true }))
    }));

    const newState = {
      ...state,
      skills: fullyCompletedSkills
    };

    setState(newState);
    saveAppState(newState);
  };

  const handleResetDB = () => {
    localStorage.removeItem('HIM_APP_DB_STATE');
    const resetState = loadAppState();
    setState(resetState);
    setActiveTab('journal');
  };

  return (
    <div className="min-h-screen bg-[#060606] flex text-zinc-150 selection:bg-amber-500 selection:text-black overflow-hidden select-none" id="app-viewport-enveloppe">
      
      {/* SPRINT ASSISTANT COMPANION (Toggleable bar display on wide screens) */}
      {showCompanion && (
        <SprintCompanion 
          state={state} 
          overallCompletion={overallCompletion} 
          triggerSimulate100={handleSimulate100}
          triggerResetDB={handleResetDB}
        />
      )}

      {/* CENTRAL AREA - RESPONSIVE FRAME */}
      <div className="flex-grow flex items-center justify-center p-0 lg:p-6 bg-[#080808]" id="app-canvas-container">
        
        {/* PHYSICAL SMARTPHONE SHELL wrapper to maximize "Android client" aesthetic feel */}
        <div className="w-full h-screen lg:h-[840px] max-w-lg lg:rounded-[40px] bg-[#0c0c0c] border-0 lg:border-[8px] lg:border-zinc-900/90 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden relative" id="smartphone-wrapper">
          
          {/* APP LOGO RIBBON BRANDING */}
          <div className="px-4 py-2.5 border-b border-neutral-900 bg-[#0c0c0c] select-none flex justify-between items-center z-10 shrink-0" id="brand-header">
            <div className="flex items-center gap-1.5">
              <span className="text-xs tracking-[0.25em] font-extrabold font-display bg-gradient-to-r from-white via-zinc-300 to-amber-500 bg-clip-text text-transparent">HIM</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse mt-0.5" />
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setShowCompanion(!showCompanion)}
                className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded border transition-all cursor-pointer ${
                  showCompanion 
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 hover:bg-amber-500/20' 
                    : 'bg-zinc-900 border-zinc-800 text-zinc-550 hover:bg-zinc-850 hover:text-zinc-300'
                }`}
                id="btn-toggle-companion"
              >
                {showCompanion ? 'Cacher Codes' : 'Exporter Flutter (Codes)'}
              </button>
              
              <div className="text-[9px] text-zinc-500 font-mono flex items-center gap-1">
                <span>{Math.round(overallCompletion)}% DISCIPLINE</span>
                {overallCompletion === 100 && <Sparkles size={8} className="text-amber-400 animate-pulse" />}
              </div>
            </div>
          </div>

          {/* CENTRAL APP CANVAS VIEWPORT */}
          <main className="flex-grow overflow-hidden relative bg-[#080808]" id="active-viewport-area">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.98, y: 3 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.99, y: -2 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full"
                id={`viewport-motion-wrapper-${activeTab}`}
              >
                {activeTab === 'balance' && (
                  <LaBalance state={state} onStateChange={setState} />
                )}
                {activeTab === 'journal' && (
                  <JournalChronologique state={state} onStateChange={setState} />
                )}
                {activeTab === 'skills' && (
                  <ArbreCompetences state={state} onStateChange={setState} />
                )}
                {activeTab === 'projection' && (
                  <Projection2Ans 
                    state={state} 
                    onStateChange={setState} 
                    overallCompletion={overallCompletion} 
                    triggerSimulate100={handleSimulate100} 
                  />
                )}
                {activeTab === 'secret' && (
                  <Projection2Ans 
                    state={state} 
                    onStateChange={setState} 
                    overallCompletion={overallCompletion} 
                    triggerSimulate100={handleSimulate100} 
                    isSecretTab={true} 
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* FOOTER TAB NAV CONTROLLER */}
          <Navigation 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            overallCompletion={overallCompletion} 
          />

        </div>

      </div>

    </div>
  );
}
