// Change this based on your setup:
// Android Emulator: http://10.0.2.2:5000/api
// iOS Simulator: http://localhost:5000/api
// Physical Device: http://YOUR_COMPUTER_IP:5000/api

export const API_BASE_URL = 'http://192.168.1.14:5000/api';

export const API_ENDPOINTS = {
  PARSE_SMS: '/transactions/parse',
  GET_TRANSACTIONS: '/transactions/all',
  GET_SUMMARY: '/transactions/summary',
  ANALYZE_RISK: '/risk/analyze',
  GET_SENTINEL: '/risk/sentinel',
};