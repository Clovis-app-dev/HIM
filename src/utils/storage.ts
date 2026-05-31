/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppState, JournalEntry, Habit, DailyTracking, SkillBranch, Projection } from '../types';

const STORAGE_KEY = 'HIM_APP_DB_STATE';

// Initial default state imitating a fresh installation with ready-to-test mock data
const DEFAULT_HABITS: Habit[] = [
  { id: 'hab-1', name: 'Lever sans téléphone (5h-7h)', isRequired: true, frequency: 'daily' },
  { id: 'hab-2', name: 'Douche froide & Skincare', isRequired: true, frequency: 'daily' },
  { id: 'hab-3', name: 'Méditation ou respiration Box (10 min)', isRequired: true, frequency: 'daily' },
  { id: 'hab-4', name: 'Lecture constructive (15 pages)', isRequired: true, frequency: 'daily' },
];

const DEFAULT_SKILLS: SkillBranch[] = [
  {
    id: 'argent',
    name: 'Argent',
    iconName: 'DollarSign',
    description: 'Bâtir son empire financier. Devenir libre, indépendant et souverain.',
    quests: [
      { id: 'q-arg-1', title: "Déployer l'application en prod", description: 'Mettre l\'application "HIM" à disposition du public.', difficulty: 'Silver', completed: false, scoreReward: 25 },
      { id: 'q-arg-2', title: 'Contacter des influenceurs/marques', description: 'Créer de la visibilité et négocier des contrats de partenariats.', difficulty: 'Bronze', completed: false, scoreReward: 10 },
    ],
  },
  {
    id: 'discipline',
    name: 'Discipline',
    iconName: 'ShieldAlert',
    description: 'La maitrise de soi absolue. Faire ce qui doit être fait, peu importe le ressenti.',
    quests: [
      { id: 'q-dis-1', title: 'Remplacer une session PS5 par 90 min de Deep Work', description: 'Résister à l\'appel de la dopamine rapide pour construire à long terme.', difficulty: 'Silver', completed: false, scoreReward: 40 },
      { id: 'q-dis-2', title: 'Rédiger le planning sur tableau blanc', description: 'Visualiser sa semaine avec des objectifs impitoyables.', difficulty: 'Bronze', completed: false, scoreReward: 15 },
    ],
  },
  {
    id: 'physique',
    name: 'Physique',
    iconName: 'Dumbbell',
    description: 'Forger un temple d\'acier. Force brutale, endurance et puissance physique.',
    quests: [
      { id: 'q-phy-1', title: 'Étape intermédiaire Human Flag', description: 'Travailler la force latérale pour le drapeau humain.', difficulty: 'Gold', completed: false, scoreReward: 50 },
      { id: 'q-phy-2', title: 'Session sans charge sur les lombaires', description: 'Entraînement intelligent protecteur pour le bas du dos.', difficulty: 'Silver', completed: false, scoreReward: 25 },
    ],
  },
  {
    id: 'beaute',
    name: 'Beauté',
    iconName: 'Sparkles',
    description: 'Optimiser sa génétique. Allure impeccable, hygiène totale et harmonie visuelle.',
    quests: [
      { id: 'q-bea-1', title: 'Sélectionner les pièces clés du style', description: 'Choisir des essentiels de haute qualité adaptés à sa carrure.', difficulty: 'Bronze', completed: false, scoreReward: 10 },
    ],
  },
  {
    id: 'charisme',
    name: 'Charisme & Élégance',
    iconName: 'Crown',
    description: 'Présence royale. Inspirer le respect sans dire un mot. Éloquence innée.',
    quests: [
      { id: 'q-cha-1', title: 'Maîtriser un morceau à la guitare', description: 'Apprendre un morceau marquant pour inspirer la sérénité.', difficulty: 'Gold', completed: false, scoreReward: 45 },
    ],
  },
  {
    id: 'aisance',
    name: 'Aisance Sociale',
    iconName: 'MessageCircle',
    description: 'Naviguer dans n\'importe quelle sphère. Briser la glace à volonté.',
    quests: [
      { id: 'q-ais-1', title: 'Lister 5 entrepreneurs basés à Nantes', description: 'Identifier localement des mentors ou partenaires d\'élite.', difficulty: 'Bronze', completed: false, scoreReward: 15 },
    ],
  },
];

const DEFAULT_PROJECTION: Projection = {
  visionStatement: 'Dans 2 ans, je ne vaux plus la peine d\'être comparé au moi d\'aujourd\'hui. Mon corps est athlétique, mon esprit est inébranlable et mes finances soutiennent un mode de vie libre.',
  twoYearsObjective: 'Devenir un homme de haute valeur indépendant financièrement, pesant 82 kg avec 10% de masse grasse, et capable de diriger une équipe unie.',
  milestones: [
    { id: 'm-1', targetDate: 'Dans 6 mois', goal: 'Gagner 1 500€/mois avec mon side-hustle et atteindre un niveau de forme supérieur', completed: false },
    { id: 'm-2', targetDate: 'Dans 12 mois', goal: 'Avoir consolidé ma liberté géographique et posséder un physique saillant', completed: false },
    { id: 'm-3', targetDate: 'Dans 18 mois', goal: 'Maîtriser parfaitement le charisme et guider mes premiers associés', completed: false },
    { id: 'm-4', targetDate: 'Dans 2 ans', goal: 'Consécration ultime de HIM : Atteindre l\'indépendance totale et le rayonnement physique/mental', completed: false },
  ],
};

const getPastDateStr = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const getPastDateTime = (daysAgo: number, hours: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hours, 0, 0, 0);
  return d.getTime();
};

const INITIAL_STATE: AppState = {
  journal: [],
  habits: DEFAULT_HABITS,
  dailyTracking: [],
  skills: DEFAULT_SKILLS,
  projection: DEFAULT_PROJECTION,
  userProfile: {
    username: 'Clovis',
    avatarSeed: 'him_alpha',
    level: 1,
    joinedAt: Date.now(),
  },
};

/**
 * Calculates multiplier based on the content checks of the entry title or its default category.
 * - "travail" or "code" -> coefficient * 2
 * - "salle", "sport" or "flag" -> coefficient * 1
 * - "jeux", "ps5", or "procrastination" -> coefficient * -1
 */
export function getEntryPointMultiplier(title: string, category: string): number {
  const titleLower = title.toLowerCase();
  if (titleLower.includes('travail') || titleLower.includes('code')) {
    return 2;
  } else if (titleLower.includes('salle') || titleLower.includes('sport') || titleLower.includes('flag')) {
    return 1;
  } else if (titleLower.includes('jeux') || titleLower.includes('ps5') || titleLower.includes('procrastination')) {
    return -1;
  }

  // Fallback to category base multiplier
  if (category === 'Travail') return 2;
  if (category === 'Sport') return 1;
  if (category === 'Distraction') return -1;
  return 0;
}

/**
 * Calculates the score for a single day based on activities logged and missed habits.
 * Also checks if the mandatory habits "étirement" and "subliminaux" are mentioned in daily logs.
 * If any is missing, applies automatic -3 points penalty.
 */
export function calculateDailyScore(journal: JournalEntry[], dateStr: string, missedHabitsCount: number): number {
  let score = 0;

  // Filter journal entries that belong to this date (YYYY-MM-DD in local time)
  const entriesOnDay = journal.filter(entry => {
    const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
    return entryDate === dateStr;
  });

  let hasEtirement = false;
  let hasSubliminaux = false;

  entriesOnDay.forEach(entry => {
    const titleLower = entry.title.toLowerCase();
    const multiplier = getEntryPointMultiplier(entry.title, entry.category);
    score += entry.durationHours * multiplier;

    if (titleLower.includes('étirement') || titleLower.includes('etirement')) {
      hasEtirement = true;
    }
    if (titleLower.includes('subliminaux')) {
      hasSubliminaux = true;
    }
  });

  // Subtract standard missed habits
  score -= missedHabitsCount * 3;

  // Sprint 2 habits malus system: Check mandatory habits mentioned in today's activities.
  // Apply a penalty of -3 points for each missing habit on that day.
  if (!hasEtirement) {
    score -= 3;
  }
  if (!hasSubliminaux) {
    score -= 3;
  }

  // Round to 1 decimal place
  return Math.round(score * 10) / 10;
}

export function loadAppState(): AppState {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      saveAppState(INITIAL_STATE);
      return INITIAL_STATE;
    }
    const state = JSON.parse(serialized) as AppState;
    // Basic structural checks to support iterative state versioning safely
    if (!state.skills || state.skills.length === 0) {
      state.skills = DEFAULT_SKILLS;
    }
    if (!state.projection) {
      state.projection = DEFAULT_PROJECTION;
    }
    if (!state.userProfile) {
      state.userProfile = INITIAL_STATE.userProfile;
    }
    return state;
  } catch (e) {
    console.error('Failed to load local DB state, resetting...', e);
    return INITIAL_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state to localStorage DB', e);
  }
}

export function getWeeklyScores(state: AppState): { date: string; score: number; label: string }[] {
  const result: { date: string; score: number; label: string }[] = [];
  const daysOfWeek = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

  for (let i = 6; i >= 0; i--) {
    const dateObj = new Date();
    dateObj.setDate(dateObj.getDate() - i);
    const dateStr = dateObj.toISOString().split('T')[0];
    
    // Find if we have custom tracking or determine from raw logs
    const tracking = state.dailyTracking.find(t => t.date === dateStr);
    const missedCount = tracking ? tracking.missedHabitIds.length : 0;
    
    const dayScore = calculateDailyScore(state.journal, dateStr, missedCount);
    
    result.push({
      date: dateStr,
      score: dayScore,
      label: daysOfWeek[dateObj.getDay()]
    });
  }

  return result;
}

export function getWeeklyTotalScore(state: AppState): number {
  const weekly = getWeeklyScores(state);
  const total = weekly.reduce((acc, curr) => acc + curr.score, 0);
  return Math.round(total * 10) / 10;
}
