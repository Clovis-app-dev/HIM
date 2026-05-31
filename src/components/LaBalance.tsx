/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, TrendingDown, RefreshCw, Info, Check, X, Shield, ChevronRight, Zap
} from 'lucide-react';
import { AppState, Habit } from '../types';
import { getWeeklyScores, getWeeklyTotalScore, calculateDailyScore, saveAppState } from '../utils/storage';

interface LaBalanceProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
}

export const LaBalance: React.FC<LaBalanceProps> = ({ state, onStateChange }) => {
  const weeklyScores = getWeeklyScores(state);
  const totalWeeklyScore = getWeeklyTotalScore(state);
  
  // Calculate rotation for the scale based on the weekly score
  // Clamp weekly total score between -50 and 50, and convert to degrees (-35deg to +35deg)
  const scoreMaxRange = 40; // max reference score for full tilt
  const rotationAngle = Math.min(Math.max((totalWeeklyScore / scoreMaxRange) * 32, -32), 32);

  // Today's date string representation
  const todayStr = new Date().toISOString().split('T')[0];

  // Get tracking for today or build empty tracking
  const todayTracking = state.dailyTracking.find(t => t.date === todayStr) || {
    date: todayStr,
    missedHabitIds: [],
    scoreLog: 0
  };

  // Toggle incomplete/missed habit for today
  // Note: if checked, it means the habit IS completed (does NOT count -3).
  // If UNCHECKED, it counts as a missed habit (-3) according to the user algorithm.
  const handleToggleHabitCompleted = (habitId: string) => {
    let updatedMissed = [...todayTracking.missedHabitIds];
    const isCurrentlyMissed = updatedMissed.includes(habitId);

    if (isCurrentlyMissed) {
      // It was marked as missed. Removing it means the user COMPLETED it.
      updatedMissed = updatedMissed.filter(id => id !== habitId);
    } else {
      // It was NOT missed. Adding it means the user MISSED / FAILED it.
      updatedMissed.push(habitId);
    }

    // Save tracking in state
    let updatedTrackingList = [...state.dailyTracking];
    const existingIndex = updatedTrackingList.findIndex(t => t.date === todayStr);

    const newTracking = {
      ...todayTracking,
      missedHabitIds: updatedMissed,
      scoreLog: calculateDailyScore(state.journal, todayStr, updatedMissed.length)
    };

    if (existingIndex >= 0) {
      updatedTrackingList[existingIndex] = newTracking;
    } else {
      updatedTrackingList.push(newTracking);
    }

    const newState = {
      ...state,
      dailyTracking: updatedTrackingList
    };

    onStateChange(newState);
    saveAppState(newState);
  };

  return (
    <div className="flex flex-col gap-6 p-4 overflow-y-auto max-h-[calc(100vh-10rem)]" id="la-balance-screen-root">
      {/* Premium Hero Stats Header */}
      <div className="flex flex-col bg-zinc-950/40 p-4 rounded-xl border border-neutral-900" id="balance-header-row">
        <span className="text-[9px] uppercase tracking-widest text-amber-500 font-mono font-bold">RITUEL TRANSFORMATIONEL</span>
        <div className="flex justify-between items-baseline mt-1">
          <h2 className="text-xl font-bold font-display text-white">La Balance</h2>
          <span className="text-[10px] font-mono text-zinc-500">Moyenne 7 Jours</span>
        </div>
      </div>

      {/* THE BALANCE MECHANIC: PHYSICAL SCALE */}
      <div className="flex flex-col items-center bg-[#0a0a0a] rounded-2xl border border-neutral-900/60 p-6 shadow-inner relative overflow-hidden" id="physics-balance-panel">
        
        {/* Decorative Grid Grid Overlay for technical aesthetic */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

        {/* Dynamic Center Balance Angle Display */}
        <div className="flex flex-col items-center z-10" id="balance-score-metric">
          <span className="text-[10px] tracking-widest text-neutral-500 uppercase font-mono">COURBURE 7 JOURS</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-4xl font-extrabold font-display tracking-tight ${totalWeeklyScore >= 0 ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(212,175,55,0.2)]' : 'text-zinc-600'}`}>
              {totalWeeklyScore > 0 ? `+${totalWeeklyScore}` : totalWeeklyScore}
            </span>
            <span className="text-xs text-neutral-500 font-mono">pts</span>
          </div>
          <span className="text-[10px] text-zinc-400 mt-1 font-mono flex items-center gap-1">
            {totalWeeklyScore > 0 ? (
              <>
                <TrendingUp size={12} className="text-emerald-400 animate-pulse" />
                Attraction vers HIM active (+{Math.round((totalWeeklyScore/40)*100)}%)
              </>
            ) : totalWeeklyScore < 0 ? (
              <>
                <TrendingDown size={12} className="text-rose-400" />
                Dérive vers l'Ancien Moi ({Math.round(Math.abs(totalWeeklyScore/40)*100)}%)
              </>
            ) : (
              'Indécision absolue (Équilibre)'
            )}
          </span>
        </div>

        {/* PHYSICAL GRAPHICS CONTAINER */}
        <div className="w-full h-40 flex flex-col items-center justify-end relative mt-2 z-10" id="balance-physical-rendering">
          
          {/* SCALE STRUCTURE */}
          <div className="w-full max-w-sm flex flex-col items-center">
            
            {/* Horizontal Tilting Beam */}
            <motion.div 
              animate={{ rotate: rotationAngle }}
              transition={{ type: 'spring', stiffness: 90, damping: 15 }}
              className="w-11/12 h-0.5 bg-gradient-to-r from-zinc-800 via-amber-500 to-zinc-800 rounded-full relative flex justify-between px-2"
              id="balance-horizontal-beam"
            >
              {/* Left Plate hook line */}
              <div className="absolute left-1 top-0 w-[1px] h-16 bg-gradient-to-b from-zinc-800 to-rose-950/40" />
              
              {/* Right Plate hook line */}
              <div className="absolute right-1 top-0 w-[1px] h-16 bg-gradient-to-b from-amber-500/50 to-amber-950/40" />

              {/* CENTER HUB */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-zinc-950 border border-zinc-850 shadow-[0_0_10px_rgba(245,158,11,0.2)] z-10" />

              {/* LEFT PLATE (ANCIEN MOI) */}
              <motion.div 
                className="absolute left-[-16px] top-12 w-10 flex flex-col items-center"
                style={{ originY: '0px' }}
                id="old-moi-plate"
              >
                <div className="w-10 h-0.5 bg-rose-950/40 border-b border-rose-900/30 rounded-full relative" />
                <div className="w-11 h-11 mt-1 bg-gradient-to-b from-neutral-950 to-neutral-900 rounded-xl border border-neutral-900 flex flex-col items-center justify-center shadow-lg relative">
                  <span className="text-[7px] text-zinc-500 font-mono font-semibold">OLD ME</span>
                  <span className="text-[9px] text-rose-500 font-mono font-semibold uppercase mt-0.5">Lourd</span>
                  {totalWeeklyScore < 0 && (
                    <span className="absolute -inset-0.5 rounded-xl border border-rose-500/20 bg-rose-500/5 animate-pulse" />
                  )}
                </div>
              </motion.div>

              {/* RIGHT PLATE (HIM) */}
              <motion.div 
                className="absolute right-[-16px] top-12 w-10 flex flex-col items-center"
                style={{ originY: '0px' }}
                id="him-plate"
              >
                <div className="w-10 h-0.5 bg-amber-950/40 border-b border-amber-900/40 rounded-full relative" />
                <div className="w-11 h-11 mt-1 bg-gradient-to-b from-neutral-900 to-zinc-950 rounded-xl border border-amber-950 flex flex-col items-center justify-center shadow-lg relative">
                  <Shield size={11} className="text-amber-450 mt-0.5" />
                  <span className="text-[8px] text-amber-400 font-mono font-bold uppercase mt-0.5">HIM</span>
                  {totalWeeklyScore > 0 && (
                    <span className="absolute -inset-0.5 rounded-xl border border-amber-400/30 bg-amber-400/5 animate-pulse" />
                  )}
                </div>
              </motion.div>

            </motion.div>

            {/* Scale Pillar Column and Pedestal base */}
            <div className="w-[1px] h-16 bg-gradient-to-b from-zinc-800 to-zinc-950" />
            <div className="w-10 h-1 bg-zinc-900 rounded-full z-10" />
          </div>

          {/* Scale Axis labeling */}
          <div className="w-full flex justify-between px-8 text-[9px] font-mono text-neutral-600 mt-2">
            <span className={`${totalWeeklyScore < 0 ? 'text-rose-500/60 font-semibold' : ''}`}>← ANCIEN MOI</span>
            <span className={`${totalWeeklyScore > 0 ? 'text-amber-400/80 font-bold' : ''}`}>MÉTAMORPHOSE (HIM) →</span>
          </div>

        </div>
      </div>

      {/* TODAY'S HABITS LIST (Direct deductions mechanism) */}
      <div className="flex flex-col bg-zinc-950/40 rounded-xl border border-neutral-900 p-4 gap-3" id="todays-habits-tracker">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Aujourd'hui</span>
            <h3 className="text-sm font-semibold font-display text-zinc-200">Habitudes de Discipline</h3>
          </div>
          <div className="text-[10px] font-mono bg-zinc-90 w-fit text-right px-2 py-0.5 rounded bg-amber-950/10 border border-amber-900/30 text-amber-400/90">
            {todayTracking.missedHabitIds.length > 0 ? (
              <span className="text-rose-400">-{todayTracking.missedHabitIds.length * 3} pts accumulés</span>
            ) : (
              'Zéro pénalité'
            )}
          </div>
        </div>

        {/* Habit lines */}
        <div className="flex flex-col gap-2" id="habits-checkbox-stack">
          {state.habits.map((habit) => {
            const isMissed = todayTracking.missedHabitIds.includes(habit.id);
            const isCompleted = !isMissed; // Default completed if not marked missed

            return (
              <div 
                key={habit.id}
                onClick={() => handleToggleHabitCompleted(habit.id)}
                className={`flex justify-between items-center p-2.5 rounded-lg border transition-all duration-200 cursor-pointer select-none ${
                  isCompleted 
                    ? 'bg-neutral-950/30 border-neutral-900 hover:border-neutral-800' 
                    : 'bg-rose-950/10 border-rose-900/20 hover:border-rose-900/40'
                }`}
                id={`habit-card-${habit.id}`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-4.5 h-4.5 rounded flex items-center justify-center transition-all duration-200 ${
                    isCompleted 
                      ? 'bg-amber-400/10 border border-amber-400/40 text-amber-400' 
                      : 'bg-zinc-900 border border-neutral-800 text-neutral-600'
                  }`}>
                    {isCompleted && <Check size={11} strokeWidth={3} />}
                  </div>
                  <span className={`text-[11px] font-medium transition-colors duration-200 ${
                    isCompleted ? 'text-zinc-300' : 'text-neutral-500 line-through'
                  }`}>
                    {habit.name}
                  </span>
                </div>
                
                <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                  isCompleted 
                    ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-900/30' 
                    : 'bg-rose-950/40 text-rose-400 border border-rose-900/40'
                }`}>
                  {isCompleted ? 'Validé' : 'Échec (-3)'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* HISTORIC SEVEN DAYS SCOREBOARD */}
      <div className="flex flex-col bg-zinc-950/20 rounded-xl border border-neutral-900 p-4 gap-3 select-none" id="seven-days-trend-container">
        <h3 className="text-xs font-semibold font-display tracking-wide uppercase text-zinc-400">Rapport de Discipline sur 7 jours</h3>
        
        <div className="grid grid-cols-7 gap-1" id="weekly-sparkbar-grid">
          {weeklyScores.map((day, idx) => {
            const isToday = day.date === todayStr;
            const scorePercent = Math.min(Math.max((day.score / 20) * 100, -100), 100); // 20 standard high score reference
            
            return (
              <div 
                key={day.date} 
                className={`flex flex-col items-center p-1 rounded-lg ${isToday ? 'bg-zinc-900/60 border border-amber-500/20' : 'bg-neutral-950/20'}`}
                title={`${day.date} : ${day.score} pts`}
              >
                <span className="text-[8px] font-mono text-zinc-500 font-semibold">{day.label}</span>
                
                {/* Visual mini-bar inside trend charts */}
                <div className="w-1.5 h-14 bg-zinc-900 rounded-full my-2 flex items-center justify-center relative overflow-hidden">
                  
                  {day.score > 0 ? (
                    <div 
                      style={{ height: `${Math.abs(scorePercent)}%` }} 
                      className="absolute bottom-0 w-full bg-gradient-to-t from-amber-600 to-amber-400 rounded-b-full transition-all duration-300"
                    />
                  ) : day.score < 0 ? (
                    <div 
                      style={{ height: `${Math.abs(scorePercent)}%` }} 
                      className="absolute top-0 w-full bg-gradient-to-b from-rose-800 to-rose-600 rounded-t-full transition-all duration-300"
                    />
                  ) : null}

                </div>

                <span className={`text-[8px] font-mono font-semibold ${
                  day.score > 0 
                    ? 'text-amber-450' 
                    : day.score < 0 
                      ? 'text-rose-500' 
                      : 'text-zinc-600'
                }`}>
                  {day.score === 0 ? '0' : day.score > 0 ? `+${Math.round(day.score)}` : Math.round(day.score)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
