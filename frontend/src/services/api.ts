import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/api';
import { Transaction, RiskAnalysis, Mission, Streak } from '../types';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // Transaction APIs
  parseSMS: async (smsText: string): Promise<Transaction> => {
    const response = await api.post(API_ENDPOINTS.PARSE_SMS, { sms_text: smsText });
    return response.data.transaction;
  },

  getAllTransactions: async (): Promise<Transaction[]> => {
    const response = await api.get(API_ENDPOINTS.GET_TRANSACTIONS);
    return response.data.transactions;
  },

  getTransactionSummary: async () => {
    const response = await api.get(API_ENDPOINTS.GET_SUMMARY);
    return response.data;
  },

  // Risk Analysis APIs
  analyzeRisk: async (): Promise<RiskAnalysis> => {
    const response = await api.post(API_ENDPOINTS.ANALYZE_RISK);
    return response.data.analysis;
  },

  getSentinelScore: async () => {
    const response = await api.get(API_ENDPOINTS.GET_SENTINEL);
    return response.data;
  },

  // Mission APIs
  generateMission: async (userId: string = 'default_user', spendingData: any = {}): Promise<Mission> => {
    const response = await api.post('/missions/generate', {
      user_id: userId,
      spending_data: spendingData,
    });
    return response.data.mission;
  },

  getMissions: async (userId: string = 'default_user'): Promise<Mission[]> => {
    const response = await api.get(`/missions/all?user_id=${userId}`);
    return response.data.missions;
  },

  getMission: async (missionId: string): Promise<Mission> => {
    const response = await api.get(`/missions/${missionId}`);
    return response.data.mission;
  },

  updateMissionProgress: async (missionId: string, amount: number): Promise<Mission> => {
    const response = await api.post(`/missions/${missionId}/update`, { amount });
    return response.data.mission;
  },

  completeMission: async (missionId: string): Promise<{ mission: Mission; points_earned: number }> => {
    const response = await api.post(`/missions/${missionId}/complete`);
    return response.data;
  },

  validateMissionFromTransaction: async (
    userId: string,
    transaction: Transaction
  ): Promise<Mission[]> => {
    const response = await api.post('/missions/validate', {
      user_id: userId,
      transaction,
    });
    return response.data.updated_missions;
  },

  getMissionStats: async (userId: string = 'default_user') => {
    const response = await api.get(`/missions/stats?user_id=${userId}`);
    return response.data.stats;
  },

  // Streak APIs
  checkStreak: async (userId: string = 'default_user'): Promise<Streak> => {
    const response = await api.post('/streak/check', { user_id: userId });
    return response.data.streak;
  },

  incrementStreak: async (
    userId: string = 'default_user',
    activityType: string = 'mission'
  ): Promise<Streak> => {
    const response = await api.post('/streak/increment', {
      user_id: userId,
      activity_type: activityType,
    });
    return response.data.streak;
  },

  useStreakFreeze: async (userId: string = 'default_user'): Promise<Streak> => {
    const response = await api.post('/streak/use-freeze', { user_id: userId });
    return response.data.streak;
  },

  addStreakFreeze: async (userId: string = 'default_user', count: number = 1): Promise<Streak> => {
    const response = await api.post('/streak/add-freeze', {
      user_id: userId,
      count,
    });
    return response.data.streak;
  },

  recordPerfectDay: async (userId: string = 'default_user') => {
    const response = await api.post('/streak/perfect-day', { user_id: userId });
    return response.data;
  },

  getStreak: async (userId: string = 'default_user'): Promise<Streak> => {
    const response = await api.get(`/streak/get?user_id=${userId}`);
    return response.data.streak;
  },

  getStreakMilestones: async (userId: string = 'default_user') => {
    const response = await api.get(`/streak/milestones?user_id=${userId}`);
    return response.data;
  },

  // Points & Gamification
  addPoints: async (userId: string, points: number, reason: string) => {
    const response = await api.post('/gamification/add-points', {
      user_id: userId,
      points,
      reason,
    });
    return response.data;
  },

  getUserLevel: async (userId: string) => {
    const response = await api.get(`/gamification/level?user_id=${userId}`);
    return response.data;
  },
};

export default apiService;