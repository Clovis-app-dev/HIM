import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Clock, Eye, EyeOff } from 'lucide-react';
import { AppState, JournalEntry, CategoryType } from '../types';
import { saveAppState, calculateDailyScore, getEntryPointMultiplier } from '../utils/storage';

interface JournalChronologiqueProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
}

export const JournalChronologique: React.FC<JournalChronologiqueProps> = ({ state, onStateChange }) => {
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('1.5');
  const [category, setCategory] = useState<CategoryType>('Travail');
  const [activeFilter, setActiveFilter] = useState<'all' | 'today'>('today');
  const [showPresets, setShowPresets] = useState<boolean>(false);

  const todayStr = new Date().toISOString().split('T')[0];

  const presets = [
    { label: '🏋️‍♂️ Gym (+1.5h)', title: 'Séance de sport intense', cat: 'Sport' as CategoryType, dur: '1.5' },
    { label: '💻 Side Project (+2h)', title: 'Code side project application', cat: 'Travail' as CategoryType, dur: '2' },
    { label: '🙆‍♂️ Étirements (+0.5h)', title: 'Séance étirement et gain postural', cat: 'Sport' as CategoryType, dur: '0.5' },
    { label: '🎧 Subliminaux (+0.5h)', title: 'Focus subliminaux écoute active', cat: 'Travail' as CategoryType, dur: '0.5' },
    { label: '🎮 Procrastination (-1h)', title: 'Jeux vidéo ps5 et distraction', cat: 'Distraction' as CategoryType, dur: '1' }
  ];

  const handleApplyPreset = (preset: typeof presets[0]) => {
    setTitle(preset.title);
    setCategory(preset.cat);
    setDuration(preset.dur);
  };

  const calculatePredictedScore = (): number => {
    const durVal = parseFloat(duration) || 0;
    const multiplier = getEntryPointMultiplier(title, category);
    return Math.round(durVal * multiplier * 10) / 10;
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const durVal = parseFloat(duration);
    if (isNaN(durVal) || durVal <= 0) return;

    const newEntry: JournalEntry = {
      id: `je-added-${Date.now()}`,
      timestamp: Date.now(),
      title: title.trim(),
      category: category,
      durationHours: Math.round(durVal * 10) / 10
    };

    const updatedJournal = [newEntry, ...state.journal];

    const todayTracking = state.dailyTracking.find(t => t.date === todayStr);
    const missedCount = todayTracking ? todayTracking.missedHabitIds.length : 0;
    const newScore = calculateDailyScore(updatedJournal, todayStr, missedCount);

    const updatedTrackingList = [...state.dailyTracking];
    const trackingIndex = updatedTrackingList.findIndex(t => t.date === todayStr);

    if (trackingIndex >= 0) {
      updatedTrackingList[trackingIndex] = {
        ...updatedTrackingList[trackingIndex],
        scoreLog: newScore
      };
    } else {
      updatedTrackingList.push({
        date: todayStr,
        missedHabitIds: [],
        scoreLog: newScore
      });
    }

    const newState = {
      ...state,
      journal: updatedJournal,
      dailyTracking: updatedTrackingList
    };

    onStateChange(newState);
    saveAppState(newState);

    setTitle('');
  };

  const handleDeleteEntry = (entryId: string) => {
    const updatedJournal = state.journal.filter(entry => entry.id !== entryId);

    const todayTracking = state.dailyTracking.find(t => t.date === todayStr);
    const missedCount = todayTracking ? todayTracking.missedHabitIds.length : 0;
    const newScore = calculateDailyScore(updatedJournal, todayStr, missedCount);

    const updatedTrackingList = [...state.dailyTracking];
    const trackingIndex = updatedTrackingList.findIndex(t => t.date === todayStr);

    if (trackingIndex >= 0) {
      updatedTrackingList[trackingIndex] = {
        ...updatedTrackingList[trackingIndex],
        scoreLog: newScore
      };
    }

    const newState = {
      ...state,
      journal: updatedJournal,
      dailyTracking: updatedTrackingList
    };

    onStateChange(newState);
    saveAppState(newState);
  };

  const filteredJournal = state.journal.filter(entry => {
    if (activeFilter === 'today') {
      const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
      return entryDate === todayStr;
    }
    return true;
  });

  const getCategoryDot = (cat: CategoryType) => {
    switch (cat) {
      case 'Travail':
        return 'bg-white shadow-[0_0_6px_rgba(255,255,255,0.4)]'; // Titanium White for work
      case 'Sport':
        return 'bg-neutral-450'; // Slate grey for sport
      case 'Distraction':
        return 'bg-neutral-800'; // Dark onyx grey for distractions
      default:
        return 'bg-neutral-700';
    }
  };

  // Habits check for Today
  const entriesToday = state.journal.filter(e => new Date(e.timestamp).toISOString().split('T')[0] === todayStr);
  const hasEtirement = entriesToday.some(e => e.title.toLowerCase().includes('étirement') || e.title.toLowerCase().includes('etirement'));
  const hasSubliminaux = entriesToday.some(e => e.title.toLowerCase().includes('subliminaux'));

  return (
    <div className="flex flex-col gap-6 p-4 overflow-y-auto max-h-[calc(100vh-10rem)] no-scrollbar" id="journal-screen-scroll-container">
      
      {/* Small header */}
      <div className="flex flex-col py-1" id="journal-heading">
        <span className="text-[8px] uppercase tracking-widest text-neutral-500 font-mono">ENREGISTREMENT DE RIGUEUR</span>
        <div className="flex justify-between items-baseline mt-0.5">
          <h2 className="text-xl font-bold font-display text-white tracking-tight">Journal Actuel</h2>
          <span className="text-[9px] font-mono text-zinc-500">Flux chronologique</span>
        </div>
      </div>

      {/* FORM LOGGER */}
      <form onSubmit={handleAddEntry} className="bg-[#080808]/40 border border-neutral-900/60 rounded-xl p-4 flex flex-col gap-4" id="log-activity-form">
        <div>
          <label className="text-[7.5px] uppercase tracking-wider font-mono text-zinc-500 block mb-1">Activité accomplie</label>
          <input
            type="text"
            placeholder="Ex: Programmation intense, Musculation..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-900/60 rounded-lg py-2 px-3 text-xs text-white placeholder-neutral-700 focus:outline-none focus:border-neutral-750 transition-colors font-sans"
            id="input-action-title"
          />
        </div>

        <div className="grid grid-cols-2 gap-4" id="form-secondary-inputs">
          <div>
            <label className="text-[7.5px] uppercase tracking-wider font-mono text-zinc-500 block mb-1">Catégorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryType)}
              className="w-full bg-neutral-950 border border-neutral-900/60 rounded-lg py-2 px-2.5 text-xs text-zinc-300 font-sans focus:outline-none focus:border-neutral-750 transition-colors cursor-pointer"
              id="select-action-category"
            >
              <option value="Travail">💼 Travail (*2.0)</option>
              <option value="Sport">🏋️‍♀️ Sport (*1.0)</option>
              <option value="Distraction">🎮 Distraction (*-1.0)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[7.5px] uppercase tracking-wider font-mono text-zinc-500">Durée</label>
              <span className="text-[10px] font-bold font-mono text-white bg-neutral-900 px-1.5 py-0.25 rounded border border-neutral-800">{duration}h</span>
            </div>
            
            <div className="bg-neutral-950 border border-neutral-900/60 rounded-lg p-2.5 flex flex-col gap-1">
              <input
                type="range"
                min="0.5"
                max="8.0"
                step="0.5"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-white outline-none"
                id="input-action-duration-slider"
              />
            </div>
          </div>
        </div>

        {/* Predictive points dynamic preview */}
        <div className="flex justify-between items-center bg-neutral-950/60 border border-neutral-900/40 py-2.5 px-3 rounded-lg text-[9px] font-mono" id="activity-estimate-ribbon">
          <span className="text-zinc-550">INCIDENCE DE L'ACTION :</span>
          <span className={`font-bold ${
            calculatePredictedScore() > 0 
              ? 'text-white' 
              : calculatePredictedScore() < 0 
                ? 'text-neutral-500' 
                : 'text-neutral-600'
          }`}>
            {calculatePredictedScore() > 0 ? `+${calculatePredictedScore().toFixed(1)}` : calculatePredictedScore().toFixed(1)} pts
          </span>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          id="btn-submit-activity"
        >
          <Plus size={12} strokeWidth={3} /> Enregistrer
        </button>
      </form>

      {/* QUICK PRESETS IN AN ACCORDION DRAWER */}
      <div className="flex flex-col bg-[#080808]/40 border border-neutral-900/60 rounded-xl" id="quick-presets-section">
        <button
          type="button"
          onClick={() => setShowPresets(!showPresets)}
          className="flex justify-between items-center py-3 px-4 text-[9px] font-mono text-zinc-500 hover:text-white transition-colors cursor-pointer w-full"
        >
          <span className="tracking-widest uppercase">CONTRÔLES DE TEST</span>
          <span className="text-[10px]">{showPresets ? <EyeOff size={12} /> : <Eye size={12} />}</span>
        </button>

        <AnimatePresence>
          {showPresets && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 pt-0 border-t border-neutral-950 grid grid-cols-2 gap-2" id="presets-grid">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="text-[9px] text-left p-2 rounded-lg bg-neutral-950 border border-neutral-900 hover:border-neutral-800 text-zinc-500 hover:text-white transition-all font-mono truncate cursor-pointer"
                    id={`preset-btn-${idx}`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DAILY MANDATORY PENALTY FEEDBACK WIDGET */}
      <div className="bg-[#080808]/40 border border-neutral-900/60 rounded-xl p-3.5 flex flex-col gap-2" id="sprint2-habits-malus-widget">
        <div className="flex justify-between items-center">
          <span className="text-[8px] uppercase tracking-wider font-mono text-zinc-550 font-bold">RITUELS REQUIS DANS LE LOGS</span>
          <span className="text-[7.5px] font-mono text-zinc-650 bg-neutral-950 px-2 py-0.5 rounded border border-neutral-900">ABSENCE = -3 PTS</span>
        </div>

        <div className="grid grid-cols-2 gap-3" id="habits-verification-badges">
          <div className={`p-2.5 rounded-lg border flex flex-col transition-all ${
            hasEtirement
              ? 'bg-neutral-950 border-neutral-850 text-white'
              : 'bg-transparent border-neutral-950 text-neutral-600'
          }`} id="etirement-verification-badge">
            <span className="text-[10.5px] font-bold">🙆‍♂️ Étirements</span>
            <span className="text-[8px] font-mono mt-1 text-zinc-500">
              {hasEtirement ? 'Présent dans les logs' : 'Pénalité active'}
            </span>
          </div>

          <div className={`p-2.5 rounded-lg border flex flex-col transition-all ${
            hasSubliminaux
              ? 'bg-neutral-950 border-neutral-850 text-white'
              : 'bg-transparent border-neutral-950 text-neutral-600'
          }`} id="subliminaux-verification-badge">
            <span className="text-[10.5px] font-bold">🎧 Subliminaux</span>
            <span className="text-[8px] font-mono mt-1 text-zinc-500">
              {hasSubliminaux ? 'Présent dans les logs' : 'Pénalité active'}
            </span>
          </div>
        </div>
      </div>

      {/* LOG HISTORY */}
      <div className="flex flex-col gap-3" id="log-history-section">
        <div className="flex justify-between items-center">
          <h3 className="text-[8px] font-bold font-mono tracking-wider uppercase text-zinc-550">Chronologie</h3>
          
          <div className="flex bg-neutral-950 border border-neutral-900/60 rounded-lg p-0.5" id="history-filter-toggle">
            <button
              type="button"
              onClick={() => setActiveFilter('today')}
              className={`text-[8.5px] font-mono py-1 px-2.5 rounded-md transition-colors cursor-pointer ${
                activeFilter === 'today' ? 'bg-neutral-900 text-white font-bold' : 'text-neutral-500'
              }`}
              id="filter-today-btn"
            >
              Aujourd'hui
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`text-[8.5px] font-mono py-1 px-2.5 rounded-md transition-colors cursor-pointer ${
                activeFilter === 'all' ? 'bg-neutral-900 text-white font-bold' : 'text-neutral-500'
              }`}
              id="filter-all-btn"
            >
              Historique
            </button>
          </div>
        </div>

        {filteredJournal.length === 0 ? (
          <div className="bg-transparent border border-neutral-950 rounded-xl py-8 text-center text-[10.5px] text-neutral-600" id="empty-history-placeholder">
            <span>Aucune action consignée pour le moment.</span>
          </div>
        ) : (
          <div className="flex flex-col" id="activity-logs-list">
            {filteredJournal.map((entry, entryIdx) => {
              const formattedTime = new Date(entry.timestamp).toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit'
              });
              const formattedDate = new Date(entry.timestamp).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short'
              });

              const entryMultiplier = getEntryPointMultiplier(entry.title, entry.category);
              const pointsGained = entry.durationHours * entryMultiplier;

              return (
                <div
                  key={entry.id}
                  className={`flex justify-between items-center py-3.5 border-b border-neutral-950 group relative ${
                    entryIdx === 0 ? 'pt-2' : ''
                  }`}
                  id={`activity-card-${entry.id}`}
                >
                  {/* Vertical line indicator */}
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${getCategoryDot(entry.category)}`} />
                    <div className="min-w-0">
                      <h4 className="text-[11.5px] font-medium text-zinc-200 leading-snug truncate">{entry.title}</h4>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[8.5px] font-mono text-zinc-550">
                        <span>{entry.durationHours}h</span>
                        <span>•</span>
                        <span>{formattedDate} {formattedTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <div className="text-right font-mono" id={`entry-metric-col-${entry.id}`}>
                      <div className={`text-[10px] font-bold ${pointsGained < 0 ? 'text-neutral-500' : 'text-white'}`}>
                        {pointsGained > 0 ? '+' : ''}{pointsGained.toFixed(1)} pts
                      </div>
                      <div className="text-[6.5px] text-zinc-650 uppercase font-mono tracking-wider">{entry.category}</div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="text-neutral-700 hover:text-white p-1 rounded transition-all cursor-pointer opacity-0 group-hover:opacity-100 touch-manipulation"
                      title="Supprimer"
                      id={`delete-entry-btn-${entry.id}`}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
