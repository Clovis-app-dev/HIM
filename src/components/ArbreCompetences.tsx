/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  DollarSign, ShieldCheck, Dumbbell, Sparkles, Crown, MessageSquare, 
  ChevronRight, CheckCircle, Plus, Edit3, Save, Trash2, X, AlertTriangle, ArrowLeft
} from 'lucide-react';
import { AppState, SkillBranch, Quest } from '../types';
import { saveAppState } from '../utils/storage';

interface ArbreCompetencesProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
}

export const ArbreCompetences: React.FC<ArbreCompetencesProps> = ({ state, onStateChange }) => {
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  
  // States for adding/editing a quest
  const [isEditingQuest, setIsEditingQuest] = useState<string | null>(null); // Quest ID or 'new'
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDifficulty, setEditDifficulty] = useState<Quest['difficulty']>('Silver');

  const selectedBranch = state.skills.find(b => b.id === selectedBranchId);

  const getBranchIcon = (iconName: string) => {
    switch (iconName) {
      case 'DollarSign': return DollarSign;
      case 'ShieldAlert': return ShieldCheck;
      case 'Dumbbell': return Dumbbell;
      case 'Sparkles': return Sparkles;
      case 'Crown': return Crown;
      case 'MessageCircle': return MessageSquare;
      default: return Sparkles;
    }
  };

  const getBranchColor = (branchId: string) => {
    switch (branchId) {
      case 'argent': return 'text-emerald-400 border-emerald-950 hover:border-emerald-900/60 shadow-emerald-950/20';
      case 'discipline': return 'text-amber-400 border-amber-950 hover:border-amber-900/60 shadow-amber-950/20';
      case 'physique': return 'text-sky-400 border-sky-950 hover:border-sky-900/60 shadow-sky-950/20';
      case 'beaute': return 'text-rose-450 border-rose-950 hover:border-rose-900/60 shadow-rose-950/20';
      case 'charisme': return 'text-purple-400 border-purple-950 hover:border-purple-900/60 shadow-purple-950/20';
      case 'aisance': return 'text-indigo-400 border-indigo-950 hover:border-indigo-900/60 shadow-indigo-950/20';
      default: return 'text-zinc-400 border-zinc-950';
    }
  };

  const getDifficultyPoints = (diff: Quest['difficulty']) => {
    switch (diff) {
      case 'Bronze': return 10;
      case 'Silver': return 25;
      case 'Gold': return 50;
      case 'Mythic': return 100;
    }
  };

  // Toggle quest completed state
  const handleToggleQuest = (branchId: string, questId: string) => {
    const updatedSkills = state.skills.map(b => {
      if (b.id !== branchId) return b;
      return {
        ...b,
        quests: b.quests.map(q => {
          if (q.id !== questId) return q;
          return { ...q, completed: !q.completed };
        })
      };
    });

    const newState = { ...state, skills: updatedSkills };
    onStateChange(newState);
    saveAppState(newState);
  };

  // Delete quest
  const handleDeleteQuest = (branchId: string, questId: string) => {
    const updatedSkills = state.skills.map(b => {
      if (b.id !== branchId) return b;
      return {
        ...b,
        quests: b.quests.filter(q => q.id !== questId)
      };
    });

    const newState = { ...state, skills: updatedSkills };
    onStateChange(newState);
    saveAppState(newState);
    setIsEditingQuest(null);
  };

  // Open edit form
  const handleStartEdit = (quest: Quest) => {
    setIsEditingQuest(quest.id);
    setEditTitle(quest.title);
    setEditDescription(quest.description);
    setEditDifficulty(quest.difficulty);
  };

  const handleStartNewQuest = () => {
    setIsEditingQuest('new');
    setEditTitle('');
    setEditDescription('');
    setEditDifficulty('Silver');
  };

  // Save or Add Quest
  const handleSaveQuest = (branchId: string) => {
    if (!editTitle.trim()) return;

    const updatedSkills = state.skills.map(b => {
      if (b.id !== branchId) return b;

      let updatedQuests = [...b.quests];
      const points = getDifficultyPoints(editDifficulty);

      if (isEditingQuest === 'new') {
        const newQuest: Quest = {
          id: `q-custom-${Date.now()}`,
          title: editTitle.trim(),
          description: editDescription.trim(),
          difficulty: editDifficulty,
          completed: false,
          scoreReward: points
        };
        updatedQuests.push(newQuest);
      } else {
        updatedQuests = updatedQuests.map(q => {
          if (q.id !== isEditingQuest) return q;
          return {
            ...q,
            title: editTitle.trim(),
            description: editDescription.trim(),
            difficulty: editDifficulty,
            scoreReward: points
          };
        });
      }

      return {
        ...b,
        quests: updatedQuests
      };
    });

    const newState = { ...state, skills: updatedSkills };
    onStateChange(newState);
    saveAppState(newState);

    // Reset editing
    setIsEditingQuest(null);
  };

  return (
    <div className="flex flex-col gap-5 p-4 overflow-y-auto max-h-[calc(100vh-10rem)]" id="skills-screen-root">
      
      {/* Dynamic Back or Header section */}
      {!selectedBranch ? (
        <>
          {/* Main List of 6 Branches */}
          <div className="flex justify-between items-center bg-zinc-950/40 p-4 rounded-xl border border-neutral-900" id="skills-header">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-mono">STANDARDS EXTRÊMES</span>
              <h2 className="text-xl font-bold font-display text-white mt-0.5">Arbre de Compétences</h2>
            </div>
            <span className="text-[10px] font-mono py-1 px-2.5 rounded bg-amber-950/20 border border-amber-900/30 text-amber-500 font-bold">
              6 Branches
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3" id="branches-selection-grid">
            {state.skills.map((branch) => {
              const Icon = getBranchIcon(branch.iconName);
              const branchColorClass = getBranchColor(branch.id);
              
              // Stats
              const totalQuests = branch.quests.length;
              const completedQuests = branch.quests.filter(q => q.completed).length;
              const progressPercent = totalQuests > 0 ? (completedQuests / totalQuests) * 100 : 0;

              return (
                <div
                  key={branch.id}
                  onClick={() => setSelectedBranchId(branch.id)}
                  className={`flex flex-col bg-zinc-950/20 hover:bg-neutral-950/40 border ${branchColorClass} p-4 rounded-xl transition-all duration-300 cursor-pointer select-none group shadow-md hover:shadow-lg`}
                  id={`branch-selection-card-${branch.id}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2.5 rounded-lg bg-neutral-900/60 border border-neutral-850">
                      <Icon size={18} />
                    </div>
                    <span className="text-[9px] font-mono py-0.5 px-2 rounded bg-black/40 border border-neutral-800 text-amber-500 font-bold">RANG {1 + Math.floor(completedQuests / 3)}</span>
                  </div>

                  <h3 className="text-xs font-bold font-display text-zinc-100 tracking-wide">{branch.name}</h3>
                  <p className="text-[9px] text-zinc-500 line-clamp-2 leading-relaxed mt-1 flex-grow mb-3">
                    {branch.description}
                  </p>

                  <div className="w-full mt-auto" id={`branch-${branch.id}-progress-wrapper`}>
                    <div className="flex justify-between text-[8px] font-mono text-zinc-500 mb-1">
                      <span>Progression</span>
                      <span>{completedQuests}/{totalQuests} ({Math.round(progressPercent)}%)</span>
                    </div>
                    <div className="w-full h-1 bg-neutral-900 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${progressPercent}%` }} 
                        className={`h-full bg-current rounded-full transition-all duration-500`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* INDIVIDUAL BRANCH DISPLAY (The actual quests editable tree) */
        <div className="flex flex-col gap-4" id={`branch-expanded-view-${selectedBranch.id}`}>
          
          {/* Back Navigation Bar */}
          <button 
            type="button"
            onClick={() => { setSelectedBranchId(null); setIsEditingQuest(null); }}
            className="flex items-center gap-1 text-xs text-neutral-500 hover:text-white font-mono py-1 w-fit transition-colors"
            id="back-to-branches"
          >
            <ArrowLeft size={12} /> Retour aux branches
          </button>

          {/* Branch Large Header Card */}
          <div className={`p-4 bg-zinc-950/40 rounded-xl border ${getBranchColor(selectedBranch.id)} flex items-start gap-3.5`} id="branch-expanded-header">
            <div className="p-3.5 rounded-xl bg-neutral-900/60 border border-neutral-800 self-center shrink-0">
              {React.createElement(getBranchIcon(selectedBranch.iconName), { size: 24 })}
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-widest text-zinc-500 font-mono">BRANCHE DE DISCIPLINE</span>
              <h2 className="text-lg font-bold font-display text-white">{selectedBranch.name}</h2>
              <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">{selectedBranch.description}</p>
            </div>
          </div>

          {/* PALIERS DE MAÎTRISE */}
          <div className="p-4 bg-zinc-950/40 rounded-xl border border-neutral-900 flex flex-col gap-3 animate-fade-in" id="branch-paliers-container">
            <div className="flex justify-between items-center pb-1.5 border-b border-neutral-900/50">
              <span className="text-[10px] uppercase font-mono font-bold text-zinc-400">PONT DE PROGRÈS D'ALIGNEMENT</span>
              <span className="text-[11px] font-mono font-black text-amber-500">RANG {1 + Math.floor(selectedBranch.quests.filter(q => q.completed).length / 3)}</span>
            </div>
            <div className="flex flex-col gap-2.5">
              {[
                { label: 'Palier 1 : Initié', desc: "Niveau élémentaire d'entrée", req: 0 },
                { label: 'Palier 2 : Disciple', desc: "Soumission de l'Ancien Moi, rigueur", req: 3 },
                { label: 'Palier 3 : Maître', desc: "Habitudes d'alignement naturel", req: 6 },
                { label: 'Palier 4 : Souverain (HIM)', desc: "Métamorphose et rayonnement complet", req: 9 }
              ].map((p, pIdx) => {
                const totalComp = selectedBranch.quests.filter(q => q.completed).length;
                const isUnl = totalComp >= p.req;
                return (
                  <div key={pIdx} className={`flex items-center gap-2.5 justify-between py-1 ${isUnl ? 'text-zinc-300' : 'text-zinc-650'}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`text-xs ${isUnl ? 'text-amber-500' : 'text-neutral-700'}`}>
                        {isUnl ? '🔓' : '🔒'}
                      </span>
                      <div className="flex flex-col">
                        <span className={`text-[10px] font-bold ${isUnl ? 'text-zinc-200' : 'text-zinc-600'}`}>{p.label}</span>
                        <span className="text-[9px] text-zinc-500 leading-snug">{p.desc}</span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono font-bold shrink-0 ${isUnl ? 'text-amber-500' : 'text-zinc-600'}`}>
                      {isUnl ? 'ACQUIS' : `REQUIS: ${p.req - totalComp} QUÊTE(S)`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* EDIT CONTAINER OR QUESTS CONTAINER */}
          {isEditingQuest ? (
            /* ADD/EDIT FORM FOR QUEST */
            <div className="bg-neutral-950/50 p-4 border border-neutral-900 rounded-xl flex flex-col gap-3" id="quest-editing-pane">
              <div className="flex justify-between items-center pb-2 border-b border-neutral-900">
                <span className="text-[9px] uppercase font-mono font-bold text-zinc-400">
                  {isEditingQuest === 'new' ? 'Créer une nouvelle quête' : 'Modifier la quête'}
                </span>
                <button onClick={() => setIsEditingQuest(null)} className="text-zinc-600 hover:text-white">
                  <X size={14} />
                </button>
              </div>

              <div>
                <label className="text-[9px] font-mono text-zinc-500 mb-1 block uppercase">Intitulé de l'objectif</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Ex: Épargner les premiers 5k..."
                  className="w-full bg-neutral-900 border border-neutral-850 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                  id="edit-quest-title"
                />
              </div>

              <div>
                <label className="text-[9px] font-mono text-zinc-500 mb-1 block uppercase">Description / Critères de réussite</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Expliquez brièvement comment valider cet objectif..."
                  rows={2}
                  className="w-full bg-neutral-900 border border-neutral-850 rounded-lg py-2 px-3 text-xs text-white focus:outline-none"
                  id="edit-quest-description"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-mono text-zinc-500 mb-1 block uppercase">Difficulté</label>
                  <select
                    value={editDifficulty}
                    onChange={(e) => setEditDifficulty(e.target.value as Quest['difficulty'])}
                    className="w-full bg-neutral-900 border border-neutral-850 rounded-lg py-2 px-3 text-xs text-zinc-300 focus:outline-none cursor-pointer"
                    id="edit-quest-difficulty"
                  >
                    <option value="Bronze">Bronze (+10 pts)</option>
                    <option value="Silver">Silver (+25 pts)</option>
                    <option value="Gold">Gold (+50 pts)</option>
                    <option value="Mythic">Mythic (+100 pts)</option>
                  </select>
                </div>

                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveQuest(selectedBranch.id)}
                    className="flex-grow py-2 bg-white text-zinc-950 hover:bg-neutral-200 rounded-lg text-xs font-bold font-display uppercase flex items-center justify-center gap-1 transition-colors"
                    id="save-quest-action-btn"
                  >
                    <Save size={12} /> {isEditingQuest === 'new' ? 'Créer' : 'Sauver'}
                  </button>

                  {isEditingQuest !== 'new' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteQuest(selectedBranch.id, isEditingQuest)}
                      className="p-2 text-rose-500 bg-rose-500/10 border border-rose-900/30 hover:bg-rose-500/20 rounded-lg"
                      title="Supprimer la quête"
                      id="delete-quest-action-btn"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* QUESTS LIST FOR THIS CURRENT SECTOR */
            <div className="flex flex-col gap-3" id="quests-list-container">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-semibold font-display uppercase text-zinc-400">Arbre d'objectifs</h3>
                <button
                  type="button"
                  onClick={handleStartNewQuest}
                  className="flex items-center gap-1 text-[10px] font-bold font-mono px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-zinc-900 border border-neutral-800 text-amber-500 hover:text-amber-450 transition-colors"
                  id="add-custom-quest-btn"
                >
                  <Plus size={11} strokeWidth={2.5} /> Ajouter une quête
                </button>
              </div>

              {selectedBranch.quests.length === 0 ? (
                <div className="p-6 bg-neutral-900/20 rounded-xl border border-neutral-950 text-center text-xs text-neutral-600 flex flex-col items-center gap-2" id="empty-quests-placeholder">
                  <AlertTriangle size={16} />
                  <span>Aucun objectif configuré pour l'instant.</span>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5" id="quests-stack">
                  {selectedBranch.quests.map((quest) => {
                    const diffColors = {
                      Bronze: 'text-amber-600 border-amber-900/30 bg-amber-950/10',
                      Silver: 'text-neutral-450 border-neutral-800 bg-neutral-900/20',
                      Gold: 'text-amber-400 border-amber-550 bg-amber-950/20',
                      Mythic: 'text-purple-400 border-purple-900/40 bg-purple-950/20 animate-pulse'
                    };

                    return (
                      <div 
                        key={quest.id}
                        className={`p-3 rounded-xl border transition-all duration-300 relative overflow-hidden flex justify-between items-start ${
                          quest.completed 
                            ? 'bg-neutral-950/40 border-neutral-850 text-zinc-500' 
                            : 'bg-neutral-950/20 border-neutral-900/60 text-white'
                        }`}
                        id={`quest-card-item-${quest.id}`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0" id={`quest-card-body-${quest.id}`}>
                          {/* Checkbox */}
                          <button
                            type="button"
                            onClick={() => handleToggleQuest(selectedBranch.id, quest.id)}
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border transition-all duration-200 ${
                              quest.completed 
                                ? 'bg-amber-400/10 border-amber-500/40 text-amber-400' 
                                : 'bg-zinc-900 border-neutral-800 text-neutral-600 hover:border-neutral-700'
                            }`}
                            id={`quest-checkbox-${quest.id}`}
                          >
                            {quest.completed && <CheckCircle size={12} strokeWidth={2.5} />}
                          </button>

                          <div className="min-w-0">
                            <h4 className={`text-[11px] font-semibold leading-snug break-words ${
                              quest.completed ? 'line-through text-neutral-600' : 'text-zinc-200'
                            }`}>
                              {quest.title}
                            </h4>
                            <p className={`text-[9px] mt-0.5 font-normal leading-relaxed break-words ${
                              quest.completed ? 'text-zinc-600' : 'text-zinc-400'
                            }`}>
                              {quest.description}
                            </p>
                            <div className="flex gap-1.5 mt-2 flex-wrap text-[8px] font-mono" id={`quest-badges-sub-${quest.id}`}>
                              <span className={`px-1.5 py-0.5 rounded border ${diffColors[quest.difficulty]}`}>
                                {quest.difficulty}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-500">
                                +{quest.scoreReward} pts XP
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleStartEdit(quest)}
                          className="text-zinc-600 hover:text-white p-1 rounded hover:bg-neutral-900 shrunk-0 ml-1.5 transition-all text-right self-start"
                          title="Modifier les détails de la quête"
                          id={`edit-btn-for-quest-${quest.id}`}
                        >
                          <Edit3 size={11} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
