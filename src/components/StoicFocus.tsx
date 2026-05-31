import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Square, Flame, Sparkles, Trophy, Brain } from 'lucide-react';
import { AppState, JournalEntry, CategoryType } from '../types';
import { saveAppState, calculateDailyScore } from '../utils/storage';

interface StoicFocusProps {
  state: AppState;
  onStateChange: (newState: AppState) => void;
}

const STOIC_QUOTES = [
  { text: "La discipline est liberté. L'homme libre est celui qui se maîtrise.", author: "Sénèque" },
  { text: "Ne gaspille plus ton temps à disputer sur ce que doit être l'homme de bien. Sois-le.", author: "Marc Aurèle" },
  { text: "Ce qui trouble les hommes, ce ne sont pas les choses, mais les opinions qu'ils en ont.", author: "Épictète" },
  { text: "Associe-toi avec ceux qui te rendront meilleur. Accueille ceux que tu peux rendre meilleurs.", author: "Sénèque" },
  { text: "Hâte-toi de vivre et considère chaque jour comme une vie à part entière.", author: "Sénèque" },
  { text: "L'obstacle est le chemin. Ce qui entrave l'action fait avancer l'action.", author: "Marc Aurèle" },
  { text: "Si tu veux ne pas être colérique, ne nourris pas ton habitude.", author: "Épictète" },
  { text: "La seule richesse qui te restera toujours est celle que tu as donnée.", author: "Sénèque" },
];

export const StoicFocus: React.FC<StoicFocusProps> = ({ state, onStateChange }) => {
  const [durationPreset, setDurationPreset] = useState<number>(45); // in minutes
  const [timeLeft, setTimeLeft] = useState<number>(45 * 60); // in seconds
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [quoteIndex, setQuoteIndex] = useState<number>(0);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync time left when changing preset if timer not running
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(durationPreset * 60);
    }
  }, [durationPreset, isRunning]);

  // Rotates quotes every 45 seconds while focused
  useEffect(() => {
    let quoteInterval: NodeJS.Timeout;
    if (isRunning) {
      quoteInterval = setInterval(() => {
        setQuoteIndex((prev) => (prev + 1) % STOIC_QUOTES.length);
      }, 45000);
    }
    return () => clearInterval(quoteInterval);
  }, [isRunning]);

  // Main timer logic
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleFocusSuccess();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  // Play Tibetan Bell Sound using Web Audio API (No external file needed)
  const playTibetanBell = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Main fundamental note (deep meditation frequency)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(293.66, ctx.currentTime); // D4 note (focus)
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(587.33, ctx.currentTime); // D5 harmonic

      gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
      // Bell envelope (long exponential decay)
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 4.5);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 5);
      osc2.stop(ctx.currentTime + 5);
    } catch (e) {
      console.warn("Audio Context blocked or not supported on this device", e);
    }
  };

  const handleStartStop = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(durationPreset * 60);
  };

  const handleFocusSuccess = () => {
    setIsRunning(false);
    playTibetanBell();
    
    // Calculate hours representing the preset
    const hours = Math.round((durationPreset / 60) * 100) / 100;
    
    const todayStr = new Date().toISOString().split('T')[0];
    
    const newEntry: JournalEntry = {
      id: `je-focus-${Date.now()}`,
      timestamp: Date.now(),
      title: `Session Deep Work Stoïcien (${durationPreset} min)`,
      category: 'Travail' as CategoryType,
      durationHours: hours
    };

    const updatedJournal = [newEntry, ...state.journal];

    // Find and update score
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
    
    setShowSuccessModal(true);
  };

  // Helper formatting mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;
  };

  // Progress circle computations
  const totalSeconds = durationPreset * 60;
  const progress = isRunning ? 1 - timeLeft / totalSeconds : 1;
  const strokeDashoffset = 2 * Math.PI * 90 * (1 - progress);

  return (
    <div className="flex flex-col gap-6 p-4 overflow-y-auto max-h-[calc(100vh-10rem)] items-center justify-between h-full select-none" id="stoic-focus-root">
      
      {/* Header */}
      <div className="w-full flex flex-col bg-zinc-950/20 p-4 rounded-xl border border-neutral-900/60" id="focus-header">
        <span className="text-[9px] uppercase tracking-widest text-neutral-500 font-mono font-bold">DEEP WORK ACTIF</span>
        <div className="flex justify-between items-baseline mt-1">
          <h2 className="text-xl font-bold font-display text-white">Temple de Focus</h2>
          <span className="text-[10px] font-mono text-zinc-500">Intégrité Intellectuelle</span>
        </div>
      </div>

      {/* Preset Selectors */}
      <AnimatePresence mode="wait">
        {!isRunning && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex gap-2 bg-neutral-950/60 p-1 rounded-lg border border-neutral-900/60"
            id="focus-presets"
          >
            {[25, 45, 90].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDurationPreset(preset)}
                className={`text-[10px] font-mono font-bold px-3 py-1.5 rounded transition-all cursor-pointer ${
                  durationPreset === preset 
                    ? 'bg-white text-black' 
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                {preset} MIN
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pulsing Thin Circular Progress Indicator */}
      <div className="relative w-64 h-64 flex items-center justify-center my-4" id="circular-timer-wrapper">
        
        {/* Glow behind circle when running */}
        <AnimatePresence>
          {isRunning && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 0.1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute w-56 h-56 rounded-full bg-white blur-[40px]"
            />
          )}
        </AnimatePresence>

        <svg className="w-full h-full transform -rotate-90">
          {/* Base Circle */}
          <circle
            cx="128"
            cy="128"
            r="90"
            className="stroke-neutral-900 fill-none"
            strokeWidth="1.5"
          />
          {/* Active Progress Circle */}
          <motion.circle
            cx="128"
            cy="128"
            r="90"
            className="stroke-neutral-300 fill-none"
            strokeWidth="2"
            strokeDasharray={2 * Math.PI * 90}
            animate={{ strokeDashoffset }}
            transition={{ duration: isRunning ? 1 : 0.4, ease: "linear" }}
          />
        </svg>

        {/* Center time representation */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <motion.span 
            className={`text-4xl font-extrabold font-mono tracking-tighter ${isRunning ? 'animate-soft-pulse text-white' : 'text-neutral-400'}`}
          >
            {formatTime(timeLeft)}
          </motion.span>
          <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest mt-1.5 flex items-center gap-1">
            <Brain size={10} className="text-zinc-650" />
            {isRunning ? 'TRANSCENDANCE' : 'PRÊT AU COMBAT'}
          </span>
        </div>

      </div>

      {/* Floating Stoic Quote */}
      <div className="min-h-[50px] w-full max-w-sm px-6 text-center flex flex-col items-center justify-center" id="stoic-quote-display">
        <AnimatePresence mode="wait">
          <motion.div
            key={quoteIndex + (isRunning ? 'run' : 'stop')}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 0.7, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col gap-1.5"
          >
            <p className="text-[11px] leading-relaxed text-zinc-400 font-serif italic">
              "{STOIC_QUOTES[quoteIndex].text}"
            </p>
            <span className="text-[8px] uppercase tracking-wider font-mono text-zinc-650">
              — {STOIC_QUOTES[quoteIndex].author}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Simple Control Buttons */}
      <div className="flex gap-4 w-full max-w-xs mt-3 z-10" id="timer-action-buttons">
        <button
          type="button"
          onClick={handleStartStop}
          className="flex-grow py-3 rounded-lg bg-white hover:bg-neutral-200 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-98 cursor-pointer"
          id="btn-play-pause-timer"
        >
          {isRunning ? (
            <>
              <Square size={12} fill="black" /> Suspendre
            </>
          ) : (
            <>
              <Play size={12} fill="black" /> Entrer en Focus
            </>
          )}
        </button>

        {timeLeft !== durationPreset * 60 && (
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-3 rounded-lg bg-neutral-950 border border-neutral-900 hover:border-neutral-850 text-neutral-450 hover:text-white text-xs font-semibold uppercase font-mono transition-all active:scale-98 cursor-pointer"
            id="btn-reset-timer"
          >
            Reset
          </button>
        )}
      </div>

      {/* Success Modal Celebration */}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 flex items-center justify-center p-6 z-50 backdrop-blur-md"
            id="focus-success-overlay"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 15 }}
              className="bg-[#0c0c0c] border border-neutral-850 p-6 rounded-2xl max-w-xs text-center flex flex-col items-center gap-4 shadow-2xl"
              id="focus-success-card"
            >
              <div className="p-3 bg-white/5 border border-white/10 rounded-full text-white animate-bounce">
                <Trophy size={28} />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-mono tracking-widest text-amber-500 uppercase font-black">TRIOMPHE DE VOLONTÉ</span>
                <h3 className="text-base font-bold font-display text-white">Session Complétée !</h3>
              </div>
              <p className="text-[10px] text-zinc-400 leading-relaxed">
                Félicitations Clovis. Ton esprit est resté de marbre pendant **{durationPreset} minutes**. 
                Une action de travail vient d'être créditée à ton journal à hauteur de **+{(Math.round((durationPreset/60)*2*10)/10).toFixed(1)} pts**.
              </p>
              <button
                type="button"
                onClick={() => setShowSuccessModal(false)}
                className="w-full py-2 bg-white hover:bg-neutral-200 text-black font-bold text-xs uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                id="btn-dismiss-success-modal"
              >
                Continuer la Métamorphose
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
