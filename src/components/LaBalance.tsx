import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Check, Compass, Eye, Sparkles } from 'lucide-react';
import { AppState } from '../types';
import { getWeeklyScores, getWeeklyTotalScore, calculateDailyScore, saveAppState } from '../utils/storage';

interface LaBalanceProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
}

const MORNING_QUOTES = [
  "La force d'âme ne consiste pas à ne pas avoir de passions, mais à les maîtriser.",
  "Chaque jour est une nouvelle vie. Vis-le dans la discipline et le silence.",
  "Ce que tu fais en secret définit qui tu es à la lumière du jour.",
  "Ne t'explique pas, agis. Laisse tes actes témoigner de ton identité.",
  "Le confort engourdit l'âme. La rigueur réveille le souverain en toi.",
  "Fais chaque action de ta journée comme si c'était la dernière de ta vie.",
  "Rien n'est noble si ce n'est d'être le maître absolu de ses propres pensées.",
  "La constance est la seule arme qui brise la résistance du destin."
];

export const LaBalance: React.FC<LaBalanceProps> = ({ state, onStateChange }) => {
  const [quote, setQuote] = useState<string>('');
  
  const weeklyScores = getWeeklyScores(state);
  const totalWeeklyScore = getWeeklyTotalScore(state);
  
  // Choose quote based on today's date so it stays constant for the day
  useEffect(() => {
    const todayIndex = new Date().getDate() % MORNING_QUOTES.length;
    setQuote(MORNING_QUOTES[todayIndex]);
  }, []);

  // Today's date string representation
  const todayStr = new Date().toISOString().split('T')[0];

  // Get tracking for today
  const todayTracking = state.dailyTracking.find(t => t.date === todayStr) || {
    date: todayStr,
    missedHabitIds: [],
    scoreLog: 0
  };

  const handleToggleHabitCompleted = (habitId: string) => {
    let updatedMissed = [...todayTracking.missedHabitIds];
    const isCurrentlyMissed = updatedMissed.includes(habitId);

    if (isCurrentlyMissed) {
      updatedMissed = updatedMissed.filter(id => id !== habitId);
    } else {
      updatedMissed.push(habitId);
    }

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

  // Convert total weekly score to percentage position (0 to 100%)
  // Range reference is from -30 (0%) to +30 (100%), 0 score is 50%
  const scoreMaxLimit = 30;
  const alignmentPercent = Math.min(Math.max(((totalWeeklyScore + scoreMaxLimit) / (scoreMaxLimit * 2)) * 100, 0), 100);

  return (
    <div className="flex flex-col gap-6 p-4 overflow-y-auto max-h-[calc(100vh-10rem)] no-scrollbar" id="la-balance-screen-root">
      
      {/* 1. Stoic Wisdom Banner */}
      <div className="flex flex-col py-1 px-2 border-l border-neutral-800 bg-transparent" id="stoic-banner">
        <span className="text-[7.5px] uppercase tracking-[0.2em] text-neutral-600 font-mono font-bold">MAXIME MATINALE</span>
        <p className="text-[11.5px] leading-relaxed text-zinc-400 font-serif italic mt-1">
          "{quote}"
        </p>
      </div>

      {/* 2. Sleek Metrics Dashboard */}
      <div className="flex flex-col gap-2.5" id="stats-dashboard">
        <div className="flex justify-between items-end">
          <div>
            <span className="text-[8px] uppercase tracking-widest text-neutral-500 font-mono">ALIGNEMENT DISCIPLINE</span>
            <h2 className="text-2xl font-extrabold font-display text-white mt-0.5 tracking-tight flex items-center gap-1.5">
              La Balance
              {totalWeeklyScore > 0 && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
            </h2>
          </div>
          
          <div className="flex flex-col items-end">
            <span className="text-[8px] uppercase tracking-widest text-neutral-550 font-mono">MOYENNE 7 JOURS</span>
            <span className={`text-base font-extrabold font-mono mt-0.5 ${totalWeeklyScore >= 0 ? 'text-white' : 'text-neutral-500'}`}>
              {totalWeeklyScore > 0 ? `+${totalWeeklyScore.toFixed(1)}` : totalWeeklyScore.toFixed(1)} pts
            </span>
          </div>
        </div>

        {/* METAMORPHOSIS GAUGE DE LUMIÈRE HORIZONTALE */}
        <div className="bg-[#080808]/40 border border-neutral-900/60 rounded-xl p-5 relative overflow-hidden flex flex-col gap-5" id="light-gauge-panel">
          {/* Subtle Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.005)_1px,transparent_1px)] bg-[size:100%_8px] pointer-events-none" />

          {/* Fact-based Status Text */}
          <div className="flex justify-between items-center z-10 text-[9px] font-mono text-zinc-550">
            <span>ANCIEN MOI</span>
            <span className="text-white font-bold flex items-center gap-1">
              {totalWeeklyScore > 0 ? (
                <>
                  <TrendingUp size={10} />
                  ALIGNE À {Math.min(Math.round((totalWeeklyScore / scoreMaxLimit) * 100), 100)}% AVEC HIM
                </>
              ) : totalWeeklyScore < 0 ? (
                <>
                  <TrendingDown size={10} className="text-neutral-600" />
                  DÉRIVE À {Math.min(Math.abs(Math.round((totalWeeklyScore / scoreMaxLimit) * 100)), 100)}%
                </>
              ) : (
                "ÉQUILIBRE CRITIQUE"
              )}
            </span>
            <span>HIM ARCHÉTYPE</span>
          </div>

          {/* Glowing horizontal index line */}
          <div className="w-full h-1 bg-neutral-900 rounded-full relative my-1 z-10" id="gauge-bar-wrapper">
            
            {/* Ambient indicator gradient color background */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-neutral-900/20 via-neutral-800 to-white/10" />

            {/* Glowing moving silver pin */}
            <motion.div 
              style={{ left: `${alignmentPercent}%` }}
              animate={{ left: `${alignmentPercent}%` }}
              transition={{ type: 'spring', stiffness: 80, damping: 18 }}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-black flex items-center justify-center cursor-pointer shadow-[0_0_10px_2px_rgba(255,255,255,0.4)]"
              id="gauge-glow-cursor"
            >
              <div className="w-1 h-1 rounded-full bg-black" />
            </motion.div>
          </div>

          {/* Subtitle status description */}
          <p className="text-[10px] text-zinc-500 text-center leading-relaxed font-sans px-4 z-10">
            {totalWeeklyScore > 8 ? (
              "L'énergie est orientée avec précision. L'architecture de discipline résiste. Continuez à forcer la réalité."
            ) : totalWeeklyScore < 0 ? (
              "L'ancien moi applique sa gravité. Résistez à la tentation de la facilité. Redressez la Balance dès aujourd'hui."
            ) : (
              "Aucune force ne domine pour l'instant. Prenez une décision tranchée pour faire basculer la jauge."
            )}
          </p>
        </div>
      </div>

      {/* 3. Daily Habits Section */}
      <div className="flex flex-col gap-2.5" id="habits-section">
        <div className="flex justify-between items-baseline">
          <span className="text-[8px] uppercase tracking-widest text-neutral-500 font-mono">HABITUDES OBLIGATOIRES</span>
          <span className="text-[9.5px] font-mono text-zinc-500">
            {todayTracking.missedHabitIds.length > 0 ? (
              <span className="text-zinc-650 font-medium">-{todayTracking.missedHabitIds.length * 3} pts de pénalité</span>
            ) : (
              "Aura préservée (0 malus)"
            )}
          </span>
        </div>

        <div className="flex flex-col bg-[#080808]/20 border border-neutral-900/60 rounded-xl divide-y divide-neutral-950/80" id="habits-list">
          {state.habits.map((habit) => {
            const isMissed = todayTracking.missedHabitIds.includes(habit.id);
            const isCompleted = !isMissed;

            return (
              <div 
                key={habit.id}
                onClick={() => handleToggleHabitCompleted(habit.id)}
                className="flex justify-between items-center py-3.5 px-4 transition-colors hover:bg-neutral-950/40 cursor-pointer select-none"
                id={`habit-card-${habit.id}`}
              >
                <div className="flex items-center gap-3">
                  {/* Rounded minimal checkbox */}
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all duration-200 ${
                    isCompleted 
                      ? 'bg-white border-white text-black' 
                      : 'bg-transparent border-neutral-800 text-transparent'
                  }`}>
                    {isCompleted && <Check size={10} strokeWidth={3} />}
                  </div>
                  <span className={`text-[11.5px] font-medium transition-colors ${
                    isCompleted ? 'text-zinc-200' : 'text-neutral-600 line-through'
                  }`}>
                    {habit.name}
                  </span>
                </div>
                
                <span className={`text-[8px] font-mono tracking-wider uppercase px-2 py-0.5 rounded-full ${
                  isCompleted 
                    ? 'text-zinc-400 font-medium bg-neutral-900 border border-neutral-800' 
                    : 'text-neutral-700 bg-transparent'
                }`}>
                  {isCompleted ? 'ACQUIS' : 'ÉCHEC (-3)'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Sleek 7-Day Sparkline Trend */}
      <div className="flex flex-col gap-2.5" id="trend-section">
        <span className="text-[8px] uppercase tracking-widest text-neutral-500 font-mono">TENDANCE DE LA SEMAINE</span>
        
        <div className="bg-[#080808]/40 border border-neutral-900/60 rounded-xl p-4 flex flex-col gap-4 select-none" id="trend-panel">
          <div className="grid grid-cols-7 gap-2.5" id="weekly-bars-grid">
            {weeklyScores.map((day) => {
              const isToday = day.date === todayStr;
              // Reference 15 points high score for thin bars
              const scorePercent = Math.min(Math.max((day.score / 15) * 100, -100), 100);
              
              return (
                <div 
                  key={day.date} 
                  className={`flex flex-col items-center py-1.5 rounded-lg transition-all ${
                    isToday ? 'bg-white/5 border border-white/10' : 'bg-transparent'
                  }`}
                  title={`${day.date} : ${day.score} pts`}
                >
                  <span className={`text-[8.5px] font-mono font-bold ${isToday ? 'text-white' : 'text-neutral-600'}`}>
                    {day.label}
                  </span>
                  
                  {/* Ultra-thin Minimal bar */}
                  <div className="w-[1.5px] h-12 bg-neutral-900/60 rounded-full my-2.5 flex items-center justify-center relative overflow-hidden">
                    {day.score > 0 ? (
                      <div 
                        style={{ height: `${Math.abs(scorePercent)}%` }} 
                        className="absolute bottom-0 w-full bg-white rounded-full transition-all duration-300"
                      />
                    ) : day.score < 0 ? (
                      <div 
                        style={{ height: `${Math.abs(scorePercent)}%` }} 
                        className="absolute top-0 w-full bg-neutral-600 rounded-full transition-all duration-300"
                      />
                    ) : null}
                  </div>

                  <span className={`text-[8.5px] font-mono font-bold ${
                    day.score > 0 
                      ? 'text-zinc-200' 
                      : day.score < 0 
                        ? 'text-neutral-600' 
                        : 'text-neutral-700'
                  }`}>
                    {day.score === 0 ? '0' : day.score > 0 ? `+${Math.round(day.score)}` : Math.round(day.score)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
    </div>
  );
};
