/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Target, Award, Eye, Calendar, Sparkles, Feather, ShieldCheck, 
  CheckSquare, Lock, Compass, ArrowRight, UserCheck, Flame
} from 'lucide-react';
import { AppState, ProjectionMilestone } from '../types';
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
      <div className="flex flex-col gap-6 p-4 overflow-y-auto max-h-[calc(100vh-10rem)]" id="secret-screen-root">
        {isLocked ? (
          /* LOCKED STATE */
          <div className="flex flex-col items-center justify-center p-8 bg-[#0a0a0a] rounded-2xl border border-neutral-900/60 text-center min-h-[350px] relative overflow-hidden" id="secret-locked-ui">
            
            {/* Ambient Background Glow */}
            <div className="absolute -top-12 w-48 h-48 rounded-full bg-violet-600/5 blur-[50px] pointer-events-none" />
            <div className="absolute -bottom-12 w-48 h-48 rounded-full bg-amber-600/5 blur-[50px] pointer-events-none" />

            <div className="p-4 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-600 mb-4 animate-pulse">
              <Lock size={36} />
            </div>

            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-zinc-100">Le Miroir Sacré Intouchable</h3>
            <p className="text-[11px] text-zinc-500 max-w-xs mt-2.5 leading-relaxed">
              Cet écran final secret de félicitations représente l'illumination absolue de HIM. Il ne s'ouvre que lorsque vous aurez accompli **100% de réussite** ({Math.round(overallCompletion)}% actuellement).
            </p>

            {/* Simulated progress slider bar */}
            <div className="w-10/12 max-w-[220px] bg-neutral-900 h-1.5 rounded-full my-4 overflow-hidden" id="secret-lock-bar">
              <div 
                style={{ width: `${overallCompletion}%` }} 
                className="h-full bg-gradient-to-r from-amber-500 to-violet-500 rounded-full transition-all duration-300"
              />
            </div>

            <span className="text-[10px] font-mono text-zinc-650 mb-4 uppercase">
              RESTE {(100 - overallCompletion).toFixed(0)}% D'EFFORTS SPECTACULAIRES
            </span>

            {/* CHEAT TRIGGER BUTTON FOR IN-DEPTH COMPILATION AND FEEDBACK TESTING */}
            <button
              type="button"
              onClick={triggerSimulate100}
              className="px-4 py-2 bg-gradient-to-r from-amber-550 to-violet-650 hover:from-amber-500 hover:to-violet-600 border border-amber-900/40 text-white font-bold text-[10px] uppercase font-mono rounded-lg transition-transform hover:scale-[1.03] active:scale-[0.98] shadow-lg shadow-violet-950/20"
              id="simulate-completion-btn"
            >
              ⚡ CHEAT : Simuler 100% de réussite
            </button>
          </div>
        ) : (
          /* UNLOCKED STATE - HIGH FIDELITY CELEBRATION! */
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center p-6 bg-[#0a0a0a] border border-amber-500/35 rounded-2xl text-center min-h-[440px] relative overflow-hidden"
            id="secret-achievement-celebration"
          >
            {/* Epic Particle/Glow Matrix background */}
            <div className="absolute inset-0 bg-transparent bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.08),transparent_80%)] pointer-events-none" />
            <div className="absolute -right-24 -top-24 w-48 h-48 rounded-full bg-amber-500/10 blur-[80px]" />
            <div className="absolute -left-24 -bottom-24 w-48 h-48 rounded-full bg-violet-600/10 blur-[80px]" />
            
            <div className="p-4 rounded-full bg-amber-500/10 border-2 border-amber-450 text-amber-400 mb-4 flex items-center justify-center animate-bounce duration-1000 shadow-[0_0_25px_rgba(212,175,55,0.35)]" id="victory-crown-shield">
              <Award size={48} />
            </div>

            <span className="text-[9px] font-mono tracking-[0.25em] text-amber-450 uppercase animate-pulse">INITIATION ACCOMPLIE • LE SACRE</span>
            <h2 className="text-2xl font-extrabold font-display text-white mt-1.5 drop-shadow-sm">TU ES DEVENU HIM</h2>
            
            <p className="text-[11px] text-zinc-400 mt-3 max-w-sm leading-relaxed" id="victory-narrative">
              L'arbre est entièrement purifié, les quêtes de discipline sont tombées sous l'épée de ta constance. L'ancien moi s'est évaporé dans les oubliettes du temps. Tu as forcé le respect, et matérialisé la vision de tes 2 ans.
            </p>

            <blockquote className="mt-5 p-3.5 bg-neutral-950 border border-neutral-900 rounded-xl max-w-xs font-serif italic text-[11px] text-zinc-300 relative" id="victory-philosophical-quote">
              "L'identité n'est pas un concept abstrait. Elle est la somme géométrique des sacrifices que tu as eu le courage de faire en silence."
            </blockquote>

            {/* Interactive Victory statistics summarizing the ultimate accomplishments */}
            <div className="grid grid-cols-2 gap-4 w-full mt-6 bg-zinc-950/40 p-3.5 border border-neutral-900 rounded-xl" id="victory-track-highlights">
              <div className="flex flex-col items-center">
                <span className="text-[8px] font-mono text-zinc-500 uppercase">SCORE DE TRANSFORMATION</span>
                <span className="text-amber-450 text-base font-extrabold font-mono mt-0.5">100% IMMORTEL</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[8px] font-mono text-zinc-500 uppercase font-bold">STATUT DU MIROIR</span>
                <span className="text-violet-400 text-xs font-bold font-mono mt-1 uppercase">ARCHÉTYPE ABSOLU</span>
              </div>
            </div>

            {/* Custom Interactive Secret Ribbon containing developer congrats and feedback invitation */}
            <div className="text-[9px] font-mono text-zinc-600 mt-6" id="dev-secret-footnote">
              CLOVIS • LE MIROIR EST DÉSORMAIS PURIFIÉ DE TOUT REGRET.
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  // STANDARD 2-YEAR PROJECTION MODULE SCREEN
  return (
    <div className="flex flex-col gap-5 p-4 overflow-y-auto max-h-[calc(100vh-10rem)]" id="projection-screen-root">
      
      {/* Header section */}
      <div className="flex justify-between items-center bg-zinc-950/40 p-4 rounded-xl border border-neutral-900" id="projection-title-header">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-mono font-bold">HORIZON TEMPOREL +2 ANS</span>
          <h2 className="text-xl font-bold font-display text-white mt-0.5">Vision & Projection</h2>
        </div>
        <div className="p-1.5 bg-indigo-950/10 border border-indigo-900/30 text-indigo-400 rounded-lg">
          <Target size={16} />
        </div>
      </div>

      {/* METAMORPHOSIS STATEMENT BOX */}
      <div className="bg-gradient-to-b from-neutral-950/60 to-[#0a0a0a] p-4.5 rounded-xl border border-neutral-900 shadow-xl flex flex-col gap-3" id="vision-statement-box">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <Feather size={13} className="text-indigo-400" />
            <h3 className="text-xs font-semibold font-display uppercase tracking-wide text-zinc-200">Philosophie de Vie Indomptable</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isEditingVision) {
                handleSaveVision();
              } else {
                setIsEditingVision(true);
              }
            }}
            className="text-[10px] font-mono text-amber-500 hover:text-amber-450 flex items-center gap-1 bg-zinc-90 w-fit cursor-pointer"
            id="edit-vision-statement-btn"
          >
            {isEditingVision ? '💾 Enregistrer' : '✍️ Modifier'}
          </button>
        </div>

        {isEditingVision ? (
          <div className="flex flex-col gap-3" id="edit-vision-inputs">
            <div>
              <span className="text-[8px] font-mono text-zinc-600 block mb-1 uppercase">Ma vision à 2 ans (Mentalité globale)</span>
              <textarea
                value={visionStatement}
                onChange={(e) => setVisionStatement(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-850 rounded-lg p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-800"
                rows={3}
                id="edit-vision-desc"
              />
            </div>
            <div>
              <span className="text-[8px] font-mono text-zinc-600 block mb-1 uppercase">Objectif Métrique concret (Poids, Finances, Projets...)</span>
              <input
                type="text"
                value={twoYearsObjective}
                onChange={(e) => setTwoYearsObjective(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-850 rounded-lg p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-800"
                id="edit-vision-objective-input"
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5" id="view-vision-state">
            <p className="text-xs italic font-serif text-neutral-350 leading-relaxed border-l-2 border-indigo-950 pl-3.5 bg-neutral-950/20 py-1">
              "{state.projection.visionStatement}"
            </p>

            <div className="flex items-center gap-2 bg-neutral-950/50 p-2.5 rounded-lg border border-neutral-900" id="goal-highlights-row">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
              <div className="min-w-0">
                <span className="text-[8px] font-mono text-neutral-500 block uppercase">Objectif Physique & Financier majeur :</span>
                <span className="text-[10px] font-semibold text-zinc-300 font-display block leading-snug truncate">{state.projection.twoYearsObjective}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CHRONOLOGICAL MILESTONES (Les étapes clés) */}
      <div className="flex flex-col bg-zinc-950/20 rounded-xl border border-neutral-900 p-4 gap-3.5" id="projection-milestones-section">
        <h3 className="text-xs font-semibold font-display uppercase text-zinc-400">Jalons intermédiaires de Réussite</h3>
        
        <div className="flex flex-col gap-3" id="milestones-steps-list">
          {state.projection.milestones.map((milestone) => (
            <div 
              key={milestone.id}
              onClick={() => handleToggleMilestone(milestone.id)}
              className={`flex justify-between items-center p-3 rounded-lg border transition-all duration-200 cursor-pointer select-none ${
                milestone.completed 
                  ? 'bg-neutral-950/40 border-neutral-850 text-neutral-500' 
                  : 'bg-neutral-950/20 border-neutral-900/60 text-white'
              }`}
              id={`milestone-row-${milestone.id}`}
            >
              <div className="flex items-center gap-3 min-w-0" id={`milestone-content-${milestone.id}`}>
                <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-all ${
                  milestone.completed 
                    ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400' 
                    : 'bg-zinc-900 border-neutral-850 text-neutral-600'
                }`}>
                  {milestone.completed && <CheckSquare size={10} strokeWidth={2.5} />}
                </div>
                <div className="min-w-0">
                  <span className={`text-[10px] font-bold font-mono uppercase ${milestone.completed ? 'text-zinc-600' : 'text-neutral-400'}`}>
                    {milestone.targetDate}
                  </span>
                  <p className={`text-[10px] mt-0.5 leading-snug ${milestone.completed ? 'line-through text-neutral-650' : 'text-zinc-300 font-medium'}`}>
                    {milestone.goal}
                  </p>
                </div>
              </div>
              <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded shrink-0 hidden sm:inline-block ${
                milestone.completed 
                  ? 'bg-indigo-950/30 text-indigo-400 border border-indigo-900/30' 
                  : 'bg-neutral-900 text-neutral-500'
              }`}>
                {milestone.completed ? 'Acquis' : 'À faire'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* METRIC LINK TO SECRET TARGET SCREEN */}
      <div className="bg-gradient-to-r from-violet-950/15 to-amber-950/10 border border-violet-900/30 rounded-xl p-4 flex flex-col items-center gap-2 text-center" id="link-to-secret-card">
        <span className="text-[8px] font-mono text-zinc-550 uppercase tracking-widest">SÉQUENCE INITIATIQUE SECRÈTE</span>
        <h4 className="text-xs font-bold font-display text-zinc-200">Votre taux de réussite globale est de {Math.round(overallCompletion)}%</h4>
        <p className="text-[9px] text-zinc-500 max-w-xs leading-normal">
          Ajustez vos habitudes ou validez vos quêtes de compétences pour purger votre miroir et libérer le secret de HIM.
        </p>
      </div>

    </div>
  );
};
