/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CategoryType = 'Travail' | 'Sport' | 'Distraction' | 'HabitudeObligatoire';

export interface JournalEntry {
  id: string;
  timestamp: number; // UTC timestamp
  title: string;
  category: CategoryType;
  durationHours: number;
}

export interface Habit {
  id: string;
  name: string;
  isRequired: boolean;
  frequency: 'daily' | 'weekly';
}

export interface DailyTracking {
  date: string; // YYYY-MM-DD
  missedHabitIds: string[]; // List of IDs of habits that were NOT completed (each counts -3)
  scoreLog: number; // Final calculated score for this day
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  difficulty: 'Bronze' | 'Silver' | 'Gold' | 'Mythic';
  completed: boolean;
  scoreReward: number;
}

export interface SkillBranch {
  id: string; // 'argent' | 'discipline' | 'physique' | 'beaute' | 'charisme' | 'aisance'
  name: string;
  iconName: string;
  description: string;
  quests: Quest[];
}

export interface ProjectionMilestone {
  id: string;
  targetDate: string; // Month/Year
  goal: string;
  completed: boolean;
}

export interface Projection {
  visionStatement: string;
  twoYearsObjective: string;
  milestones: ProjectionMilestone[];
}

export interface AppState {
  journal: JournalEntry[];
  habits: Habit[];
  dailyTracking: DailyTracking[];
  skills: SkillBranch[];
  projection: Projection;
  userProfile: {
    username: string;
    avatarSeed: string;
    level: number;
    joinedAt: number;
  };
}
