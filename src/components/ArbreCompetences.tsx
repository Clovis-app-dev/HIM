import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DollarSign, ShieldCheck, Dumbbell, Sparkles, Crown, MessageSquare, ChevronRight, Plus, Save, Trash2, ArrowLeft, X } from 'lucide-react';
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

  const getDifficultyPoints = (diff: Quest['difficulty']) => {
    switch (diff) {
      case 'Bronze': return 10;
      case 'Silver': return 25;
      case 'Gold': return 50;
      case 'Mythic': return 100;
    }
  };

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
    setIsEditingQuest(null);
  };

  return (
    <div className="flex flex-col gap-6 p-4 overflow-y-auto max-h-[calc(100vh-10rem)] no-scrollbar" id="skills-screen-root">
      
      {!selectedBranch ? (
        <>
          {/* Main List of 6 Branches */}
          <div className="flex flex-col py-1" id="skills-header">
            <span className="text-[8px] uppercase tracking-widest text-neutral-500 font-mono">STANDARDS D'EXCELLENCE</span>
            <div className="flex justify-between items-baseline mt-0.5">
              <h2 className="text-xl font-bold font-display text-white tracking-tight">Piliers d'Identité</h2>
              <span className="text-[9px] font-mono text-zinc-500">6 branches de force</span>
            </div>
          </div>

          <div className="flex flex-col bg-[#080808]/20 border border-neutral-900/60 rounded-xl divide-y divide-neutral-950/80" id="branches-list">
            {state.skills.map((branch) => {
              const Icon = getBranchIcon(branch.iconName);
              const totalQuests = branch.quests.length;
              const completedQuests = branch.quests.filter(q => q.completed).length;
              const progressPercent = totalQuests > 0 ? (completedQuests / totalQuests) * 100 : 0;
              const currentRank = 1 + Math.floor(completedQuests / 3);

              return (
                <div
                  key={branch.id}
                  onClick={() => setSelectedBranchId(branch.id)}
                  className="flex flex-col p-4 transition-colors hover:bg-neutral-950/40 cursor-pointer select-none gap-2.5"
                  id={`branch-selection-card-${branch.id}`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2.5">
                      <div className="text-neutral-550 shrink-0">
                        <Icon size={16} />
                      </div>
                      <h3 className="text-[12px] font-bold text-zinc-200">{branch.name}</h3>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[8px] text-zinc-500">
                      <span>RANG {currentRank}</span>
                      <ChevronRight size={10} className="text-neutral-700" />
                    </div>
                  </div>

                  <p className="text-[10px] text-zinc-500 leading-relaxed font-sans pr-6">
                    {branch.description}
                  </p>

                  <div className="w-full mt-1" id={`branch-${branch.id}-progress-wrapper`}>
                    <div className="flex justify-between text-[7.5px] font-mono text-zinc-650 mb-1">
                      <span>RÉUSSITE</span>
                      <span>{completedQuests}/{totalQuests} OBJECTIFS ({Math.round(progressPercent)}%)</span>
                    </div>
                    <div className="w-full h-[1.5px] bg-neutral-900 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${progressPercent}%` }} 
                        className="h-full bg-white rounded-full transition-all duration-300"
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
        <div className="flex flex-col gap-5 animate-fade-in" id={`branch-expanded-view-${selectedBranch.id}`}>
          
          {/* Back Navigation Bar */}
          <button 
            type="button"
            onClick={() => { setSelectedBranchId(null); setIsEditingQuest(null); }}
            className="flex items-center gap-1 text-[10px] text-neutral-500 hover:text-white font-mono py-1 w-fit transition-colors cursor-pointer"
            id="back-to-branches"
          >
            <ArrowLeft size={10} /> Retour aux piliers
          </button>

          {/* Branch Large Header Card */}
          <div className="py-2 flex items-start gap-3.5 border-b border-neutral-950" id="branch-expanded-header">
            <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-900 text-white shrink-0">
              {React.createElement(getBranchIcon(selectedBranch.iconName), { size: 18 })}
            </div>
            <div>
              <span className="text-[8px] uppercase tracking-widest text-zinc-500 font-mono">SECTEUR CLÉ</span>
              <h2 className="text-lg font-bold font-display text-white tracking-tight">{selectedBranch.name}</h2>
              <p className="text-[10px] text-zinc-400 mt-0.5 leading-relaxed font-sans">{selectedBranch.description}</p>
            </div>
          </div>

          {/* PALIERS DE MAÎTRISE (TIMELINE SECURE) */}
          <div className="p-4 bg-[#080808]/40 border border-neutral-900/60 rounded-xl flex flex-col gap-3" id="branch-paliers-container">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-950">
              <span className="text-[7.5px] uppercase font-mono font-bold text-zinc-550">FRONTIÈRE DE PROGRESSION</span>
              <span className="text-[10px] font-mono font-bold text-white">RANG {1 + Math.floor(selectedBranch.quests.filter(q => q.completed).length / 3)}</span>
            </div>
            
            <div className="flex flex-col gap-3 relative pl-3.5 mt-1" id="timeline-indicator-track">
              {/* Vertical timeline line */}
              <div className="absolute left-1 top-1 bottom-1 w-[1px] bg-neutral-900" />
              
              {[
                { label: 'Palier 1 : Initié', req: 0 },
                { label: 'Palier 2 : Disciple', req: 3 },
                { label: 'Palier 3 : Maître', req: 6 },
                { label: 'Palier 4 : Souverain (HIM)', req: 9 }
              ].map((p, pIdx) => {
                const totalComp = selectedBranch.quests.filter(q => q.completed).length;
                const isUnl = totalComp >= p.req;
                return (
                  <div key={pIdx} className="flex flex-col relative py-0.5 text-left">
                    {/* Small timeline node dot */}
                    <div className={`absolute -left-[16.5px] top-1 w-2.5 h-2.5 rounded-full border-2 border-black transition-colors ${
                      isUnl ? 'bg-white' : 'bg-neutral-900'
                    }`} />
                    
                    <div className="flex justify-between items-baseline min-w-0">
                      <span className={`text-[10.5px] font-bold ${isUnl ? 'text-zinc-200' : 'text-neutral-600'}`}>{p.label}</span>
                      <span className={`text-[8px] font-mono font-medium ${isUnl ? 'text-white' : 'text-neutral-700'}`}>
                        {isUnl ? 'DÉVERROUILLÉ' : `REQUIS: ${p.req - totalComp} QUÊTE(S)`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* EDIT CONTAINER OR QUESTS CONTAINER */}
          {isEditingQuest ? (
            /* ADD/EDIT FORM FOR QUEST */
            <div className="bg-[#080808]/40 border border-neutral-900/60 p-4 rounded-xl flex flex-col gap-4" id="quest-editing-pane">
              <div className="flex justify-between items-center pb-2 border-b border-neutral-950">
                <span className="text-[7.5px] uppercase font-mono font-bold text-zinc-550">
                  {isEditingQuest === 'new' ? 'Nouvel Objectif' : 'Édition Objectif'}
                </span>
                <button onClick={() => setIsEditingQuest(null)} className="text-zinc-600 hover:text-white cursor-pointer">
                  <X size={12} />
                </button>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-[7.5px] font-mono text-zinc-500 mb-1 block uppercase">Intitulé de l'objectif</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Ex: Épargner les premiers 5k..."
                    className="w-full bg-neutral-950 border border-neutral-900/60 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-neutral-750 transition-colors font-sans"
                    id="edit-quest-title"
                  />
                </div>

                <div>
                  <label className="text-[7.5px] font-mono text-zinc-500 mb-1 block uppercase">Critères de réussite</label>
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Expliquez brièvement comment valider cet objectif..."
                    rows={2}
                    className="w-full bg-neutral-950 border border-neutral-900/60 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-neutral-750 transition-colors font-sans"
                    id="edit-quest-description"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[7.5px] font-mono text-zinc-500 mb-1 block uppercase">Difficulté</label>
                    <select
                      value={editDifficulty}
                      onChange={(e) => setEditDifficulty(e.target.value as Quest['difficulty'])}
                      className="w-full bg-neutral-950 border border-neutral-900/60 rounded-lg py-2 px-2.5 text-xs text-zinc-300 focus:outline-none cursor-pointer font-sans"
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
                      className="flex-grow py-2 bg-white hover:bg-neutral-200 text-black rounded-lg text-xs font-bold font-display uppercase flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      id="save-quest-action-btn"
                    >
                      Sauver
                    </button>

                    {isEditingQuest !== 'new' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteQuest(selectedBranch.id, isEditingQuest)}
                        className="p-2 text-neutral-500 hover:text-white bg-neutral-950 border border-neutral-900 hover:border-neutral-800 rounded-lg cursor-pointer"
                        title="Supprimer"
                        id="delete-quest-action-btn"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* QUESTS LIST FOR THIS CURRENT SECTOR */
            <div className="flex flex-col gap-3" id="quests-list-container">
              <div className="flex justify-between items-center">
                <h3 className="text-[8px] font-bold font-mono tracking-wider uppercase text-zinc-550">Objectifs de la branche</h3>
                <button
                  type="button"
                  onClick={handleStartNewQuest}
                  className="flex items-center gap-1 text-[8.5px] font-bold font-mono px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-900 hover:border-neutral-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  id="add-custom-quest-btn"
                >
                  <Plus size={10} strokeWidth={3} /> AJOUTER
                </button>
              </div>

              {selectedBranch.quests.length === 0 ? (
                <div className="py-8 bg-transparent border border-neutral-950 rounded-xl text-center text-[10.5px] text-neutral-600" id="empty-quests-placeholder">
                  <span>Aucun objectif configuré.</span>
                </div>
              ) : (
                <div className="flex flex-col bg-[#080808]/20 border border-neutral-900/60 rounded-xl divide-y divide-neutral-950/80" id="quests-stack">
                  {selectedBranch.quests.map((quest) => {
                    return (
                      <div 
                        key={quest.id}
                        className="flex justify-between items-start p-4 transition-colors hover:bg-neutral-950/40"
                        id={`quest-card-item-${quest.id}`}
                      >
                        <div className="flex items-start gap-3 min-w-0" id={`quest-card-body-${quest.id}`}>
                          {/* Circular minimal checkbox */}
                          <button
                            type="button"
                            onClick={() => handleToggleQuest(selectedBranch.id, quest.id)}
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-all duration-200 cursor-pointer ${
                              quest.completed 
                                ? 'bg-white border-white text-black' 
                                : 'bg-transparent border-neutral-800 text-transparent hover:border-neutral-700'
                            }`}
                            id={`quest-checkbox-${quest.id}`}
                          >
                            {quest.completed && <Check size={9} strokeWidth={3} />}
                          </button>

                          <div className="min-w-0 pr-2">
                            <h4 className={`text-[11.5px] font-bold leading-snug break-words transition-colors ${
                              quest.completed ? 'line-through text-neutral-600' : 'text-zinc-200'
                            }`}>
                              {quest.title}
                            </h4>
                            {quest.description && (
                              <p className={`text-[10px] mt-1 leading-relaxed font-sans ${
                                quest.completed ? 'text-neutral-600' : 'text-zinc-400'
                              }`}>
                                {quest.description}
                              </p>
                            )}
                            <div className="flex gap-2 mt-2 flex-wrap text-[7.5px] font-mono" id={`quest-badges-sub-${quest.id}`}>
                              <span className="px-1.5 py-0.25 rounded bg-neutral-950 border border-neutral-900 text-zinc-500">
                                {quest.difficulty.toUpperCase()}
                              </span>
                              <span className="px-1.5 py-0.25 rounded bg-neutral-950 border border-neutral-900 text-zinc-650">
                                +{quest.scoreReward} PTS XP
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button;submit"
                          onClick={() => handleStartEdit(quest)}
                          className="text-neutral-750 hover:text-white p-1 rounded transition-colors cursor-pointer touch-manipulation"
                          title="Modifier"
                          id={`edit-btn-for-quest-${quest.id}`}
                        >
                          <span className="text-[10px] font-mono">EDIT</span>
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
