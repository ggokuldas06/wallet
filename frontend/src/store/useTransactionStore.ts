import { create } from 'zustand';
import { Transaction, RiskAnalysis } from '../types';

interface TransactionStore {
  transactions: Transaction[];
  riskAnalysis: RiskAnalysis | null;
  loading: boolean;
  error: string | null;
  
  addTransaction: (transaction: Transaction) => void;
  setTransactions: (transactions: Transaction[]) => void;
  setRiskAnalysis: (analysis: RiskAnalysis) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearData: () => void;
}

export const useTransactionStore = create<TransactionStore>((set) => ({
  transactions: [],
  riskAnalysis: null,
  loading: false,
  error: null,

  addTransaction: (transaction) =>
    set((state) => ({ 
      transactions: [...state.transactions, transaction] 
    })),

  setTransactions: (transactions) => 
    set({ transactions }),

  setRiskAnalysis: (analysis) => 
    set({ riskAnalysis: analysis }),

  setLoading: (loading) => 
    set({ loading: Boolean(loading) }),

  setError: (error) => 
    set({ error }),

  clearData: () =>
    set({
      transactions: [],
      riskAnalysis: null,
      error: null,
    }),
}));