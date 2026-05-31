import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sliders, Sparkles } from 'lucide-react';
import { AppState } from './types';
import { loadAppState, saveAppState } from './utils/storage';

// Import subcomponents
import { Navigation } from './components/Navigation';
import { LaBalance } from './components/LaBalance';
import { StoicFocus } from './components/StoicFocus';
import { JournalChronologique } from './components/JournalChronologique';
import { ArbreCompetences } from './components/ArbreCompetences';
import { Projection2Ans } from './components/Projection2Ans';
import { SprintCompanion } from './components/SprintCompanion';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('journal');
  const [state, setState] = useState<AppState | null>(null);
  const [showCompanion, setShowCompanion] = useState<boolean>(false);

  // Load state from local storage
  useEffect(() => {
    const loaded = loadAppState();
    setState(loaded);
  }, []);

  if (!state) {
    return (
      <div className="w-full h-screen bg-[#040404] flex flex-col items-center justify-center font-sans">
        <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono animate-pulse">HIM MATRIX CHARGEMENT...</span>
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
    <div className="min-h-screen bg-[#040404] flex text-zinc-300 selection:bg-white selection:text-black overflow-hidden select-none" id="app-viewport-enveloppe">
      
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
      <div className="flex-grow flex items-center justify-center p-0 lg:p-6 bg-[#040404]" id="app-canvas-container">
        
        {/* PHYSICAL SMARTPHONE SHELL wrapper to maximize "Android client" aesthetic feel */}
        <div className="w-full h-screen lg:h-[840px] max-w-lg lg:rounded-[36px] bg-[#080808] border-0 lg:border-[6px] lg:border-zinc-900/60 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden relative" id="smartphone-wrapper">
          
          {/* APP LOGO RIBBON BRANDING */}
          <div className="px-5 py-3 border-b border-neutral-950 bg-[#080808]/90 select-none flex justify-between items-center z-10 shrink-0" id="brand-header">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] tracking-[0.25em] font-extrabold font-display text-white">HIM</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-[8.5px] text-zinc-550 font-mono flex items-center gap-1">
                <span>{Math.round(overallCompletion)}% CONQUIS</span>
                {overallCompletion === 100 && <Sparkles size={8} className="text-white animate-pulse" />}
              </div>

              {/* Minimal Options sliders icon at top-right to toggle settings companion */}
              <button 
                onClick={() => setShowCompanion(!showCompanion)}
                className={`text-neutral-600 hover:text-white transition-colors cursor-pointer p-0.5`}
                title="Développeur & Synchroniseur"
                id="btn-toggle-companion"
              >
                <Sliders size={12} />
              </button>
            </div>
          </div>

          {/* CENTRAL APP CANVAS VIEWPORT */}
          <main className="flex-grow overflow-hidden relative bg-[#080808]/40" id="active-viewport-area">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.99, y: 2 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.995, y: -1 }}
                transition={{ duration: 0.15 }}
                className="w-full h-full"
                id={`viewport-motion-wrapper-${activeTab}`}
              >
                {activeTab === 'balance' && (
                  <LaBalance state={state} onStateChange={setState} />
                )}
                {activeTab === 'focus' && (
                  <StoicFocus state={state} onStateChange={setState} />
                )}
                {activeTab === 'journal' && (
                  <JournalChronologique state={state} onStateChange={setState} />
                )}
                {activeTab === 'skills' && (
                  <ArbreCompetences state={state} onStateChange={setState} />
                )}
                {activeTab === 'projection' && (
                  overallCompletion >= 100 ? (
                    <Projection2Ans 
                      state={state} 
                      onStateChange={setState} 
                      overallCompletion={overallCompletion} 
                      triggerSimulate100={handleSimulate100}
                      isSecretTab={true}
                    />
                  ) : (
                    <Projection2Ans 
                      state={state} 
                      onStateChange={setState} 
                      overallCompletion={overallCompletion} 
                      triggerSimulate100={handleSimulate100}
                    />
                  )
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
