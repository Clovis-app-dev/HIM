/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, Trash2, Calendar, Clock, BookOpen, AlertCircle, Cpu, ShieldAlert, Dumbbell, Gamepad2
} from 'lucide-react';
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

  // Today's date string representation
  const todayStr = new Date().toISOString().split('T')[0];

  // Quick preset logger to make things extremely easy to test!
  const presets = [
    { label: '🏋️‍♂️ Salle de sport (+1.5h)', title: 'Séance de sport à la salle', cat: 'Sport' as CategoryType, dur: '1.5' },
    { label: '💻 Code side project (+2h)', title: 'Programmation intensive et code application', cat: 'Travail' as CategoryType, dur: '2' },
    { label: '🙆‍♂️ Étirements dos (+0.5h)', title: 'Gains posturaux et séance étirement', cat: 'Sport' as CategoryType, dur: '0.5' },
    { label: '🎧 Subliminaux audio (+0.5h)', title: 'Session concentration subliminaux', cat: 'Travail' as CategoryType, dur: '0.5' },
    { label: '🎮 Session PS5 (-1h)', title: 'Jeux vidéo et procrastination sur ps5', cat: 'Distraction' as CategoryType, dur: '1' },
    { label: '📈 Deep Work focus (+3h)', title: 'Deep Work et travail entrepreneurial', cat: 'Travail' as CategoryType, dur: '3.0' }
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
      timestamp: Date.now(), // Today local time
      title: title.trim(),
      category: category,
      durationHours: Math.round(durVal * 10) / 10
    };

    const updatedJournal = [newEntry, ...state.journal];

    // Recalculate daily score as a sanity check for today's entry
    // Search if we already have today's tracking to grab missed habits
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

    // Clear inputs
    setTitle('');
  };

  const handleDeleteEntry = (entryId: string) => {
    const updatedJournal = state.journal.filter(entry => entry.id !== entryId);

    // Recalculate score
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

  // Filter rules
  const filteredJournal = state.journal.filter(entry => {
    if (activeFilter === 'today') {
      const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
      return entryDate === todayStr;
    }
    return true; // "all"
  });

  const getCategoryTheme = (cat: CategoryType) => {
    switch (cat) {
      case 'Travail':
        return {
          bg: 'bg-emerald-950/20',
          border: 'border-emerald-900/30',
          text: 'text-emerald-400',
          icon: Cpu,
          scoreLabel: '+2.0 pts / h'
        };
      case 'Sport':
        return {
          bg: 'bg-sky-950/20',
          border: 'border-sky-900/30',
          text: 'text-sky-400',
          icon: Dumbbell,
          scoreLabel: '+1.0 pt / h'
        };
      case 'Distraction':
        return {
          bg: 'bg-rose-950/20',
          border: 'border-rose-900/30',
          text: 'text-rose-400',
          icon: Gamepad2,
          scoreLabel: '-1.0 pt / h'
        };
      default:
        return {
          bg: 'bg-zinc-900/40',
          border: 'border-neutral-800',
          text: 'text-neutral-400',
          icon: BookOpen,
          scoreLabel: '0 pts'
        };
    }
  };

  return (
    <div className="flex flex-col gap-5 p-4 overflow-y-auto max-h-[calc(100vh-10rem)]" id="journal-screen-scroll-container">
      {/* Small header */}
      <div className="flex flex-col bg-zinc-950/40 p-4 rounded-xl border border-neutral-900" id="journal-heading">
        <span className="text-[9px] uppercase tracking-widest text-amber-500 font-mono font-bold">RITUEL DE DISCIPLINE</span>
        <div className="flex justify-between items-baseline mt-1">
          <h2 className="text-xl font-bold font-display text-white">Saisie d'Action</h2>
          <span className="text-[10px] font-mono text-zinc-500">Mise à jour en direct</span>
        </div>
      </div>

      {/* FORM LOGGER */}
      <form onSubmit={handleAddEntry} className="bg-neutral-950/40 rounded-xl border border-neutral-900 p-4 flex flex-col gap-4" id="log-activity-form">
        <div>
          <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-500 block mb-1">Qu'avez-vous accompli ?</label>
          <input
            type="text"
            placeholder="Ex: Programmation, Séance Push, Scrolling inutile..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-neutral-900 border border-neutral-850 rounded-lg py-2.5 px-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500/50 transition-colors"
            id="input-action-title"
          />
        </div>

        <div className="flex flex-col gap-3.5" id="form-secondary-inputs">
          <div>
            <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-500 block mb-1">Nature de l'action</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryType)}
              className="w-full bg-neutral-900 border border-neutral-850 rounded-lg py-2.5 px-3 text-xs text-zinc-300 font-sans focus:outline-none focus:border-amber-500/50 transition-colors cursor-pointer"
              id="select-action-category"
            >
              <option value="Travail">💼 Travail (+2.0/h)</option>
              <option value="Sport">🏋️‍♀️ Sport (+1.0/h)</option>
              <option value="Distraction">🎮 Distraction (-1.0/h)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-500">Durée de l'action</label>
              <span className="text-xs font-bold font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">{duration}h</span>
            </div>
            
            <div className="bg-neutral-900 border border-neutral-850 rounded-lg p-3 hover:border-amber-500/30 transition-all flex flex-col gap-1.5">
              <input
                type="range"
                min="0.5"
                max="8.0"
                step="0.5"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500 outline-none"
                id="input-action-duration-slider"
              />
              <div className="flex justify-between text-[8px] font-mono text-zinc-500 px-1">
                <span>0.5h</span>
                <span>2.0h</span>
                <span>4.0h</span>
                <span>6.0h</span>
                <span>8.0h</span>
              </div>
            </div>
          </div>
        </div>

        {/* Predictive points dynamic preview */}
        <div className="flex justify-between items-center bg-neutral-900 border border-neutral-850 py-2.5 px-3.5 rounded-lg" id="activity-estimate-ribbon">
          <span className="text-[10px] text-zinc-500 font-mono">INCIDENCE SUR LA BALANCE :</span>
          <span className={`text-xs font-semibold font-mono ${
            calculatePredictedScore() > 0 
              ? 'text-emerald-400' 
              : calculatePredictedScore() < 0 
                ? 'text-rose-500' 
                : 'text-neutral-500'
          }`}>
            {calculatePredictedScore() > 0 ? `+${calculatePredictedScore().toFixed(1)}` : calculatePredictedScore().toFixed(1)} pts
          </span>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-white hover:bg-neutral-200 text-[#080808] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-neutral-950"
          id="btn-submit-activity"
        >
          <Plus size={14} strokeWidth={2.5} /> Enregistrer l'Action
        </button>
      </form>

      {/* SPRINT 2: HABITS MALUS VERIFICATION PANEL */}
      <div className="bg-neutral-950/60 rounded-xl border border-neutral-900/80 p-3.5 flex flex-col gap-2.5" id="sprint2-habits-malus-widget">
        <div className="flex justify-between items-center">
          <span className="text-[9px] uppercase tracking-wider font-mono text-zinc-500 font-bold">🎯 HABITUDES OBLIGATOIRES DU JOUR</span>
          <span className="text-[8px] font-mono text-zinc-600 bg-zinc-900/50 px-1.5 py-0.5 rounded border border-neutral-850">MALUS DISCIPLINE</span>
        </div>

        <div className="grid grid-cols-2 gap-2" id="habits-verification-badges">
          {/* Étirements Check */}
          <div className={`p-2.5 rounded-lg border flex flex-col gap-1 transition-all ${
            state.journal.filter(entry => new Date(entry.timestamp).toISOString().split('T')[0] === todayStr).some(e => e.title.toLowerCase().includes('étirement') || e.title.toLowerCase().includes('etirement'))
              ? 'bg-emerald-950/10 border-emerald-900/30 text-emerald-450'
              : 'bg-rose-950/10 border-rose-900/20 text-neutral-500'
          }`} id="etirement-verification-badge">
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-bold">🙆‍♂️ Étirements</span>
              <span className="text-[8px] font-mono font-black uppercase">
                {state.journal.filter(entry => new Date(entry.timestamp).toISOString().split('T')[0] === todayStr).some(e => e.title.toLowerCase().includes('étirement') || e.title.toLowerCase().includes('etirement'))
                  ? 'Mentionné'
                  : 'Absent'
                }
              </span>
            </div>
            <p className="text-[7.5px] leading-tight text-neutral-500 mt-0.5">
              {state.journal.filter(entry => new Date(entry.timestamp).toISOString().split('T')[0] === todayStr).some(e => e.title.toLowerCase().includes('étirement') || e.title.toLowerCase().includes('etirement'))
                ? 'Pénalité évitée (0 pt)'
                : 'Malus actif (-3 pts)'
              }
            </p>
          </div>

          {/* Subliminaux Check */}
          <div className={`p-2.5 rounded-lg border flex flex-col gap-1 transition-all ${
            state.journal.filter(entry => new Date(entry.timestamp).toISOString().split('T')[0] === todayStr).some(e => e.title.toLowerCase().includes('subliminaux'))
              ? 'bg-emerald-950/10 border-emerald-900/30 text-emerald-450'
              : 'bg-rose-950/10 border-rose-900/20 text-neutral-500'
          }`} id="subliminaux-verification-badge">
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-bold">🎧 Subliminaux</span>
              <span className="text-[8px] font-mono font-black uppercase">
                {state.journal.filter(entry => new Date(entry.timestamp).toISOString().split('T')[0] === todayStr).some(e => e.title.toLowerCase().includes('subliminaux'))
                  ? 'Mentionné'
                  : 'Absent'
                }
              </span>
            </div>
            <p className="text-[7.5px] leading-tight text-neutral-500 mt-0.5">
              {state.journal.filter(entry => new Date(entry.timestamp).toISOString().split('T')[0] === todayStr).some(e => e.title.toLowerCase().includes('subliminaux'))
                ? 'Pénalité évitée (0 pt)'
                : 'Malus actif (-3 pts)'
              }
            </p>
          </div>
        </div>
      </div>

      {/* QUICK PRESETS */}
      <div className="flex flex-col gap-2" id="quick-presets-section">
        <span className="text-[9px] uppercase tracking-wider font-mono text-zinc-550">Raccourcis de Test rapides</span>
        <div className="grid grid-cols-2 gap-2" id="presets-grid">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="text-[10px] text-left p-2 rounded-lg bg-neutral-950/20 border border-neutral-900 hover:border-neutral-850 text-zinc-400 hover:text-white transition-all font-mono truncate"
              id={`preset-btn-${idx}`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* LOG HISTORY */}
      <div className="flex flex-col gap-3" id="log-history-section">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-semibold font-display tracking-wider uppercase text-zinc-400">Chronologie des actions</h3>
          <div className="flex bg-neutral-950 border border-neutral-900 rounded-lg p-0.5" id="history-filter-toggle">
            <button
              type="button"
              onClick={() => setActiveFilter('today')}
              className={`text-[9px] font-mono py-1 px-2.5 rounded-md transition-colors ${
                activeFilter === 'today' ? 'bg-zinc-900 text-white font-bold' : 'text-neutral-500 hover:text-neutral-300'
              }`}
              id="filter-today-btn"
            >
              Aujourd'hui
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`text-[9px] font-mono py-1 px-2.5 rounded-md transition-colors ${
                activeFilter === 'all' ? 'bg-zinc-900 text-white font-bold' : 'text-neutral-500 hover:text-neutral-300'
              }`}
              id="filter-all-btn"
            >
              Historique complet
            </button>
          </div>
        </div>

        {filteredJournal.length === 0 ? (
          <div className="bg-neutral-950/20 rounded-xl border border-neutral-900 p-6 text-center text-xs text-neutral-600 flex flex-col items-center gap-2" id="empty-history-placeholder">
            <Calendar size={18} />
            <span>Aucune action enregistrée pour cette période.</span>
          </div>
        ) : (
          <div className="flex flex-col gap-2" id="activity-logs-list">
            {filteredJournal.map((entry) => {
              const theme = getCategoryTheme(entry.category);
              const CatIcon = theme.icon;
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
                  className="flex justify-between items-center bg-zinc-950/20 border border-neutral-900 rounded-xl p-3 hover:border-neutral-800/80 transition-all group"
                  id={`activity-card-${entry.id}`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className={`p-2 rounded-lg border ${theme.bg} ${theme.border} ${theme.text} mt-0.5 shrink-0`}>
                      <CatIcon size={14} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-[11px] font-semibold text-zinc-200 line-clamp-1">{entry.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5 text-[9px] font-mono text-zinc-500">
                        <span className="flex items-center gap-0.5"><Clock size={9} /> {entry.durationHours}h</span>
                        <span>•</span>
                        <span>{formattedDate} {formattedTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <div className="text-right font-mono" id={`entry-metric-col-${entry.id}`}>
                      <div className={`text-[10px] font-bold ${pointsGained < 0 ? 'text-rose-500' : pointsGained > 0 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                        {pointsGained > 0 ? '+' : ''}{pointsGained.toFixed(1)}
                      </div>
                      <div className="text-[7px] text-zinc-600 uppercase font-mono tracking-wider">{entry.category}</div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="text-neutral-700 hover:text-rose-500 hover:bg-rose-500/10 p-1.5 rounded transition-all md:opacity-0 group-hover:opacity-100"
                      title="Supprimer cette action"
                      id={`delete-entry-btn-${entry.id}`}
                    >
                      <Trash2 size={12} />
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
