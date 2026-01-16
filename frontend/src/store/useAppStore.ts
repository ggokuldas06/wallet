import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, RiskAnalysis, Mission, Streak, UserProfile, DailyStats, AppMode } from '../types';

interface AppStore {
  // User & Profile
  userProfile: UserProfile | null;
  setUserProfile: (profile: UserProfile) => void;
  updateBalance: (balance: number) => void;
  setAppMode: (mode: AppMode) => void;
  
  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Transaction) => void;
  setTransactions: (transactions: Transaction[]) => void;
  
  // Risk Analysis
  riskAnalysis: RiskAnalysis | null;
  setRiskAnalysis: (analysis: RiskAnalysis) => void;
  
  // Missions
  currentMission: Mission | null;
  missions: Mission[];
  setCurrentMission: (mission: Mission | null) => void;
  addMission: (mission: Mission) => void;
  completeMission: (missionId: string) => void;
  
  // Streak & Gamification
  streak: Streak;
  updateStreak: (streak: Streak) => void;
  incrementStreak: () => void;
  breakStreak: () => void;
  useFreeze: () => void;
  
  // Points & Level
  addPoints: (points: number) => void;
  
  // Daily Stats
  dailyStats: DailyStats[];
  addDailyStats: (stats: DailyStats) => void;
  
  // UI State
  loading: boolean;
  error: string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Persistence
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
  clearData: () => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  // Initial State
  userProfile: null,
  transactions: [],
  riskAnalysis: null,
  currentMission: null,
  missions: [],
  streak: {
    current_streak: 0,
    longest_streak: 0,
    last_activity_date: new Date().toISOString(),
    freeze_count: 0,
    perfect_days: 0,
  },
  dailyStats: [],
  loading: false,
  error: null,

  // User Profile Actions
  setUserProfile: (profile) => {
    set({ userProfile: profile });
    get().saveToStorage();
  },

  updateBalance: (balance) => {
    const profile = get().userProfile;
    if (profile) {
      set({ 
        userProfile: { 
          ...profile, 
          manual_balance_override: balance 
        } 
      });
      get().saveToStorage();
    }
  },

  setAppMode: (mode) => {
    const profile = get().userProfile;
    if (profile) {
      set({ 
        userProfile: { 
          ...profile, 
          app_mode: mode 
        } 
      });
      get().saveToStorage();
    }
  },

  // Transaction Actions
  addTransaction: (transaction) => {
    set((state) => ({ 
      transactions: [...state.transactions, transaction] 
    }));
    get().saveToStorage();
  },

  setTransactions: (transactions) => {
    set({ transactions });
    get().saveToStorage();
  },

  // Risk Analysis Actions
  setRiskAnalysis: (analysis) => {
    set({ riskAnalysis: analysis });
  },

  // Mission Actions
  setCurrentMission: (mission) => {
    set({ currentMission: mission });
    get().saveToStorage();
  },

  addMission: (mission) => {
    set((state) => ({ 
      missions: [...state.missions, mission] 
    }));
    get().saveToStorage();
  },

  completeMission: (missionId) => {
    const mission = get().missions.find(m => m.id === missionId);
    if (mission) {
      // Award points
      get().addPoints(mission.points_reward);
      
      // Update mission status
      set((state) => ({
        missions: state.missions.map(m => 
          m.id === missionId ? { ...m, status: 'completed' as const } : m
        ),
        currentMission: null,
      }));
      
      get().saveToStorage();
    }
  },

  // Streak Actions
  updateStreak: (streak) => {
    set({ streak });
    get().saveToStorage();
  },

  incrementStreak: () => {
    set((state) => ({
      streak: {
        ...state.streak,
        current_streak: state.streak.current_streak + 1,
        longest_streak: Math.max(state.streak.longest_streak, state.streak.current_streak + 1),
        last_activity_date: new Date().toISOString(),
      }
    }));
    get().saveToStorage();
  },

  breakStreak: () => {
    set((state) => ({
      streak: {
        ...state.streak,
        current_streak: 0,
        last_activity_date: new Date().toISOString(),
      }
    }));
    get().saveToStorage();
  },

  useFreeze: () => {
    const streak = get().streak;
    if (streak.freeze_count > 0) {
      set((state) => ({
        streak: {
          ...state.streak,
          freeze_count: state.streak.freeze_count - 1,
        }
      }));
      get().saveToStorage();
      return true;
    }
    return false;
  },

  // Points Actions
  addPoints: (points) => {
    const profile = get().userProfile;
    if (profile) {
      const newPoints = profile.points + points;
      const newLevel = Math.floor(newPoints / 1000) + 1;
      
      set({
        userProfile: {
          ...profile,
          points: newPoints,
          level: newLevel,
        }
      });
      get().saveToStorage();
    }
  },

  // Daily Stats Actions
  addDailyStats: (stats) => {
    set((state) => ({
      dailyStats: [...state.dailyStats, stats]
    }));
    get().saveToStorage();
  },

  // UI State Actions
  setLoading: (loading) => {
    set({ loading: Boolean(loading) });
  },

  setError: (error) => {
    set({ error });
  },

  // Persistence Actions
  loadFromStorage: async () => {
    try {
      const keys = [
        'userProfile',
        'transactions',
        'missions',
        'currentMission',
        'streak',
        'dailyStats',
      ];

      const results = await AsyncStorage.multiGet(keys);
      const data: any = {};

      results.forEach(([key, value]) => {
        if (value) {
          try {
            data[key] = JSON.parse(value);
          } catch (e) {
            console.error(`Error parsing ${key}:`, e);
          }
        }
      });

      set({
        userProfile: data.userProfile || null,
        transactions: data.transactions || [],
        missions: data.missions || [],
        currentMission: data.currentMission || null,
        streak: data.streak || get().streak,
        dailyStats: data.dailyStats || [],
      });
    } catch (error) {
      console.error('Error loading from storage:', error);
    }
  },

  saveToStorage: async () => {
    try {
      const state = get();
      const dataToSave = [
        ['userProfile', JSON.stringify(state.userProfile)],
        ['transactions', JSON.stringify(state.transactions)],
        ['missions', JSON.stringify(state.missions)],
        ['currentMission', JSON.stringify(state.currentMission)],
        ['streak', JSON.stringify(state.streak)],
        ['dailyStats', JSON.stringify(state.dailyStats)],
      ];

      await AsyncStorage.multiSet(dataToSave);
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  },

  clearData: () => {
    set({
      userProfile: null,
      transactions: [],
      riskAnalysis: null,
      currentMission: null,
      missions: [],
      streak: {
        current_streak: 0,
        longest_streak: 0,
        last_activity_date: new Date().toISOString(),
        freeze_count: 0,
        perfect_days: 0,
      },
      dailyStats: [],
      error: null,
    });
    AsyncStorage.clear();
  },
}));