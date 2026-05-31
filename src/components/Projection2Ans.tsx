import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, Award, Check } from 'lucide-react';
import { AppState } from '../types';
import { saveAppState } from '../utils/storage';

interface Projection2AnsProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
  overallCompletion: number;
  triggerSimulate100: () => void;
  isSecretTab?: boolean; // if true, render the secret screen!
}

export const Projection2Ans: React.FC<Projection2AnsProps> = ({ 
  state, 
  onStateChange, 
  overallCompletion, 
  triggerSimulate100,
  isSecretTab = false 
}) => {
  const [isEditingVision, setIsEditingVision] = useState(false);
  const [visionStatement, setVisionStatement] = useState(state.projection.visionStatement);
  const [twoYearsObjective, setTwoYearsObjective] = useState(state.projection.twoYearsObjective);

  const handleSaveVision = () => {
    const updatedProjection = {
      ...state.projection,
      visionStatement,
      twoYearsObjective
    };

    const newState = {
      ...state,
      projection: updatedProjection
    };

    onStateChange(newState);
    saveAppState(newState);
    setIsEditingVision(false);
  };

  const handleToggleMilestone = (milestoneId: string) => {
    const updatedMilestones = state.projection.milestones.map(m => {
      if (m.id !== milestoneId) return m;
      return { ...m, completed: !m.completed };
    });

    const updatedProjection = {
      ...state.projection,
      milestones: updatedMilestones
    };

    const newState = {
      ...state,
      projection: updatedProjection
    };

    onStateChange(newState);
    saveAppState(newState);
  };

  // RENDER SECRET SCREEN FOR 100% COMPLETION
  if (isSecretTab) {
    const isLocked = overallCompletion < 100;

    return (
      <div className="flex flex-col gap-6 p-4 overflow-y-auto max-h-[calc(100vh-10rem)] no-scrollbar items-center justify-center h-full" id="secret-screen-root">
        {isLocked ? (
          /* LOCKED STATE */
          <div className="flex flex-col items-center justify-center p-6 bg-transparent text-center relative overflow-hidden" id="secret-locked-ui">
            
            {/* Ambient Background Glow */}
            <div className="absolute w-36 h-36 rounded-full bg-white/2 blur-[40px] pointer-events-none" />

            <div className="w-10 h-10 rounded-full border border-neutral-900 flex items-center justify-center text-neutral-600 mb-5">
              <span className="text-[10px] font-mono">🔒</span>
            </div>

            <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-zinc-300">Le Temple Sacré</h3>
            <p className="text-[10.5px] text-zinc-550 max-w-xs mt-3 leading-relaxed font-sans px-4">
              Ce miroir d'accomplissement secret ne se déverrouille qu'une fois que **100% de tes objectifs d'identité** auront été conquis. Actuellement à **{Math.round(overallCompletion)}%**.
            </p>

            {/* Simulated progress slider bar */}
            <div className="w-48 bg-neutral-950 h-[1.5px] rounded-full my-5 overflow-hidden" id="secret-lock-bar">
              <div 
                style={{ width: `${overallCompletion}%` }} 
                className="h-full bg-white rounded-full transition-all duration-300"
              />
            </div>

            <span className="text-[7.5px] font-mono text-zinc-650 uppercase tracking-wider">
              RESTE {(100 - overallCompletion).toFixed(0)}% D'EFFORTS SPECTACULAIRES
            </span>

            {/* CHEAT TRIGGER BUTTON FOR IN-DEPTH COMPILATION AND FEEDBACK TESTING */}
            <button
              type="button"
              onClick={triggerSimulate100}
              className="mt-6 px-3.5 py-1.5 bg-neutral-950 border border-neutral-900 text-zinc-500 hover:text-white font-bold text-[8.5px] uppercase font-mono rounded-lg transition-all cursor-pointer"
              id="simulate-completion-btn"
            >
              Simuler 100% (Test Dev)
            </button>
          </div>
        ) : (
          /* UNLOCKED STATE - HIGH FIDELITY CELEBRATION! */
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center p-6 bg-transparent text-center relative overflow-hidden"
            id="secret-achievement-celebration"
          >
            {/* Ambient subtle light gradient */}
            <div className="absolute w-48 h-48 rounded-full bg-white/3 blur-[60px] pointer-events-none" />
            
            <div className="w-14 h-14 rounded-full border border-white/20 text-white mb-5 flex items-center justify-center animate-soft-pulse" id="victory-crown-shield">
              <Award size={20} strokeWidth={1.5} />
            </div>

            <span className="text-[7.5px] font-mono tracking-[0.25em] text-white uppercase animate-pulse">ACCOMPLISSEMENT SACRÉ</span>
            <h2 className="text-xl font-extrabold font-display text-white mt-1.5 tracking-tight">TU ES DEVENU HIM</h2>
            
            <p className="text-[10.5px] text-zinc-400 mt-3 max-w-xs leading-relaxed font-sans px-2" id="victory-narrative">
              L'arbre d'identité est purifié. Les quêtes de discipline sont tombées sous l'épée de ta constance. L'ancien moi s'est évaporé dans le silence du passé.
            </p>

            <blockquote className="mt-5 p-4 bg-neutral-950/60 border border-neutral-900 rounded-xl max-w-xs font-serif italic text-[11px] text-zinc-300 relative" id="victory-philosophical-quote">
              "L'identité n'est pas un concept abstrait. Elle est la somme géométrique des sacrifices que tu as eu le courage de faire en silence."
            </blockquote>

            <div className="grid grid-cols-2 gap-4 w-full mt-6 bg-[#080808]/40 p-3.5 border border-neutral-900/60 rounded-xl" id="victory-track-highlights">
              <div className="flex flex-col items-center">
                <span className="text-[7px] font-mono text-zinc-650 uppercase">TRANSFORMATION</span>
                <span className="text-white text-xs font-extrabold font-mono mt-0.5">100% ACQUIS</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[7px] font-mono text-zinc-650 uppercase">STATUT DU MIROIR</span>
                <span className="text-white text-xs font-bold font-mono mt-0.5 uppercase">ARCHÉTYPE ABSOLU</span>
              </div>
            </div>

            <div className="text-[8px] font-mono text-zinc-650 mt-6" id="dev-secret-footnote">
              LE MIROIR EST DÉSORMAIS PURIFIÉ DE TOUT REGRET.
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  // STANDARD 2-YEAR PROJECTION MODULE SCREEN
  return (
    <div className="flex flex-col gap-6 p-4 overflow-y-auto max-h-[calc(100vh-10rem)] no-scrollbar" id="projection-screen-root">
      
      {/* Header section */}
      <div className="flex flex-col py-1" id="projection-title-header">
        <span className="text-[8px] uppercase tracking-widest text-neutral-500 font-mono">HORIZON TEMPOREL +2 ANS</span>
        <div className="flex justify-between items-baseline mt-0.5">
          <h2 className="text-xl font-bold font-display text-white tracking-tight">Vision Stoïcienne</h2>
          <span className="text-[9px] font-mono text-zinc-500">Miroir du futur</span>
        </div>
      </div>

      {/* METAMORPHOSIS STATEMENT BOX */}
      <div className="bg-[#080808]/40 p-4.5 rounded-xl border border-neutral-900/60 flex flex-col gap-3.5" id="vision-statement-box">
        <div className="flex justify-between items-center">
          <span className="text-[7.5px] uppercase tracking-widest font-mono text-zinc-500 font-bold">MANIFESTE D'IDENTITÉ</span>
          <button
            type="button"
            onClick={() => {
              if (isEditingVision) {
                handleSaveVision();
              } else {
                setIsEditingVision(true);
              }
            }}
            className="text-[9px] font-mono text-white hover:text-neutral-300 flex items-center gap-1 cursor-pointer"
            id="edit-vision-statement-btn"
          >
            {isEditingVision ? '💾 SAUVER' : '✍️ MODIFIER'}
          </button>
        </div>

        {isEditingVision ? (
          <div className="flex flex-col gap-3" id="edit-vision-inputs">
            <div>
              <span className="text-[7px] font-mono text-zinc-650 block mb-1 uppercase">Ma vision à 2 ans</span>
              <textarea
                value={visionStatement}
                onChange={(e) => setVisionStatement(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-900/60 rounded-lg p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-neutral-750 font-sans"
                rows={3}
                id="edit-vision-desc"
              />
            </div>
            <div>
              <span className="text-[7px] font-mono text-zinc-650 block mb-1 uppercase">Objectif Physique & Financier</span>
              <input
                type="text"
                value={twoYearsObjective}
                onChange={(e) => setTwoYearsObjective(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-900/60 rounded-lg p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-neutral-750 font-sans"
                id="edit-vision-objective-input"
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4" id="view-vision-state">
            <p className="text-[11.5px] italic font-serif text-neutral-350 leading-relaxed pl-3.5 border-l border-neutral-850 py-0.5">
              "{state.projection.visionStatement}"
            </p>

            <div className="flex items-center gap-2.5 bg-neutral-950/40 p-2.5 rounded-lg border border-neutral-900/60" id="goal-highlights-row">
              <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
              <div className="min-w-0">
                <span className="text-[7px] font-mono text-neutral-600 block uppercase">OBJECTIF ULTIME</span>
                <span className="text-[9.5px] font-semibold text-zinc-300 font-display block leading-snug truncate">{state.projection.twoYearsObjective}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CHRONOLOGICAL MILESTONES (Les étapes clés) */}
      <div className="flex flex-col gap-2.5" id="projection-milestones-section">
        <h3 className="text-[8px] font-bold font-mono tracking-wider uppercase text-zinc-550">Jalons Chronologiques</h3>
        
        <div className="flex flex-col bg-[#080808]/20 border border-neutral-900/60 rounded-xl divide-y divide-neutral-950/80" id="milestones-steps-list">
          {state.projection.milestones.map((milestone) => (
            <div 
              key={milestone.id}
              onClick={() => handleToggleMilestone(milestone.id)}
              className="flex justify-between items-center p-3.5 transition-colors hover:bg-neutral-950/40 cursor-pointer select-none"
              id={`milestone-row-${milestone.id}`}
            >
              <div className="flex items-center gap-3 min-w-0" id={`milestone-content-${milestone.id}`}>
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                  milestone.completed 
                    ? 'bg-white border-white text-black' 
                    : 'bg-transparent border-neutral-800 text-transparent'
                }`}>
                  {milestone.completed && <Check size={8} strokeWidth={3} />}
                </div>
                <div className="min-w-0 pr-2">
                  <span className={`text-[8.5px] font-mono uppercase ${milestone.completed ? 'text-zinc-650' : 'text-neutral-500'}`}>
                    {milestone.targetDate}
                  </span>
                  <p className={`text-[10.5px] mt-0.5 leading-snug ${milestone.completed ? 'line-through text-neutral-600' : 'text-zinc-300 font-medium'}`}>
                    {milestone.goal}
                  </p>
                </div>
              </div>
              <span className={`text-[8px] font-mono px-2 py-0.5 rounded-full shrink-0 ${
                milestone.completed 
                  ? 'text-zinc-400 bg-neutral-900 border border-neutral-800' 
                  : 'text-neutral-700 bg-transparent'
              }`}>
                {milestone.completed ? 'ACQUIS' : 'FUTUR'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* METRIC LINK TO SECRET TARGET SCREEN */}
      <div className="bg-gradient-to-r from-neutral-950 to-neutral-950/30 border border-neutral-900/60 rounded-xl p-4 flex flex-col items-center gap-2 text-center" id="link-to-secret-card">
        <span className="text-[7.5px] font-mono text-zinc-600 uppercase tracking-widest">PONT SACRÉ DE MÉTAMORPHOSE</span>
        <h4 className="text-[10px] font-bold text-zinc-300 font-mono">Taux de réussite globale : {Math.round(overallCompletion)}%</h4>
        <p className="text-[9px] text-zinc-500 max-w-xs leading-normal font-sans">
          Validez vos jalons et complétez les 6 piliers d'objectifs pour libérer l'accès secret de HIM.
        </p>
      </div>

    </div>
  );
};
