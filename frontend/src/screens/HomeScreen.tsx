// src/screens/HomeScreen.tsx - Enhanced with all features
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Switch } from 'react-native';
import { Card, Button } from 'react-native-paper';
import { useAppStore } from '../store/useAppStore';
import { apiService } from '../services/api';
import * as Haptics from 'expo-haptics';

export default function HomeScreen({ navigation }: any) {
  const { 
    userProfile, 
    riskAnalysis, 
    currentMission,
    streak,
    setRiskAnalysis, 
    setAppMode,
    loading, 
    setLoading, 
    setError 
  } = useAppStore();
  
  const [refreshing, setRefreshing] = useState(false);

  const appMode = userProfile?.app_mode || 'normal';
  const isNormalMode = appMode === 'normal';

  useEffect(() => {
    if (userProfile) {
      fetchRiskAnalysis();
    }
  }, [userProfile]);

  const fetchRiskAnalysis = async () => {
    try {
      setLoading(true);
      const analysis = await apiService.analyzeRisk();
      setRiskAnalysis(analysis);
      setError(null);
    } catch (error: any) {
      setError(error?.message || 'Failed to fetch risk analysis');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRiskAnalysis();
  };

  const handleModeToggle = async (value: boolean) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAppMode(value ? 'challenge' : 'normal');
  };

  const getRiskColor = (mode: string): string => {
    if (!isNormalMode) {
      // Challenge Mode colors
      switch (mode) {
        case 'SAFE': return '#00FF00'; // Neon green
        case 'WARNING': return '#FFFF00'; // Bright yellow
        case 'CRITICAL': return '#FF0000'; // Alert red
        default: return '#888';
      }
    } else {
      // Normal Mode colors
      switch (mode) {
        case 'SAFE': return '#4CAF50'; // Soft green
        case 'WARNING': return '#FF9800'; // Warm orange
        case 'CRITICAL': return '#F44336'; // Soft red
        default: return '#999';
      }
    }
  };

  const getModeCopywriting = (mode: string): string => {
    if (!isNormalMode) {
      // Challenge Mode - Direct & Factual
      switch (mode) {
        case 'SAFE': return 'RUNWAY SECURE';
        case 'WARNING': return 'LIMIT APPROACHING';
        case 'CRITICAL': return 'STOP SPENDING';
        default: return 'UNKNOWN STATE';
      }
    } else {
      // Normal Mode - Supportive & Empathetic
      switch (mode) {
        case 'SAFE': return "We're doing great!";
        case 'WARNING': return "Let's be mindful";
        case 'CRITICAL': return 'We need to be careful';
        default: return 'Checking status...';
      }
    }
  };

  const getProgressValue = (): number => {
    if (!riskAnalysis) return 0;
    return Math.min(Math.max(Number(riskAnalysis.sentinel_score) / 100, 0), 1);
  };

  // Theme styles based on mode
  const themeStyles = isNormalMode ? normalTheme : challengeTheme;

  if (!userProfile) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.message}>Complete onboarding to get started</Text>
        <Button mode="contained" onPress={() => navigation.navigate('Onboarding')}>
          Start Setup
        </Button>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: themeStyles.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Mode Toggle */}
      <Card style={[styles.card, { backgroundColor: themeStyles.cardBg }]}>
        <Card.Content>
          <View style={styles.modeToggleContainer}>
            <Text style={[styles.modeLabel, { color: themeStyles.text }]}>
              {isNormalMode ? '😊 Normal Mode' : '⚡ Challenge Mode'}
            </Text>
            <Switch
              value={!isNormalMode}
              onValueChange={handleModeToggle}
              trackColor={{ false: '#4CAF50', true: '#FF0000' }}
              thumbColor={isNormalMode ? '#fff' : '#FFFF00'}
            />
          </View>
          <Text style={[styles.modeDescription, { color: themeStyles.subtext }]}>
            {isNormalMode 
              ? 'Gentle guidance and supportive tone' 
              : 'Direct alerts and urgent warnings'}
          </Text>
        </Card.Content>
      </Card>

      {/* Sentinel Health Bar */}
      <Card style={[styles.card, { backgroundColor: themeStyles.cardBg }]}>
        <Card.Content>
          <Text style={[styles.title, { color: themeStyles.text }]}>
            {isNormalMode ? 'Financial Health' : 'SYSTEM STATUS'}
          </Text>
          
          {riskAnalysis && (
            <>
              <View style={styles.scoreContainer}>
                <Text style={[styles.scoreLabel, { color: themeStyles.subtext }]}>
                  Sentinel Score
                </Text>
                <Text style={[styles.score, { color: getRiskColor(riskAnalysis.risk_mode) }]}>
                  {riskAnalysis.sentinel_score}
                </Text>
              </View>

              {/* Health Bar */}
              <View style={[styles.healthBarContainer, { borderColor: themeStyles.border }]}>
                <View 
                  style={[
                    styles.healthBar,
                    { 
                      width: `${getProgressValue() * 100}%`,
                      backgroundColor: getRiskColor(riskAnalysis.risk_mode)
                    }
                  ]} 
                />
              </View>

              <View style={styles.statusContainer}>
                <Text style={[styles.status, { color: getRiskColor(riskAnalysis.risk_mode) }]}>
                  {getModeCopywriting(riskAnalysis.risk_mode)}
                </Text>
              </View>

              {/* Runway Predictor */}
              <Card style={[styles.runwayCard, { backgroundColor: themeStyles.accentBg }]}>
                <Card.Content>
                  <Text style={[styles.runwayLabel, { color: themeStyles.text }]}>
                    {isNormalMode ? 'Money lasts for' : 'RUNWAY REMAINING'}
                  </Text>
                  <Text style={[styles.runwayValue, { color: getRiskColor(riskAnalysis.risk_mode) }]}>
                    {riskAnalysis.runway_days.toFixed(0)} days
                  </Text>
                  <Text style={[styles.runwaySubtext, { color: themeStyles.subtext }]}>
                    {isNormalMode 
                      ? 'At current spending rate' 
                      : `BURN RATE: ₹${riskAnalysis.daily_burn_rate.toFixed(0)}/day`}
                  </Text>
                </Card.Content>
              </Card>

              {/* Metrics Grid */}
              <View style={styles.metricsContainer}>
                <View style={styles.metric}>
                  <Text style={[styles.metricLabel, { color: themeStyles.subtext }]}>
                    Balance
                  </Text>
                  <Text style={[styles.metricValue, { color: themeStyles.text }]}>
                    ₹{riskAnalysis.current_balance.toFixed(0)}
                  </Text>
                </View>

                <View style={styles.metric}>
                  <Text style={[styles.metricLabel, { color: themeStyles.subtext }]}>
                    Daily Limit
                  </Text>
                  <Text style={[styles.metricValue, { color: themeStyles.text }]}>
                    ₹{riskAnalysis.safe_daily_limit?.toFixed(0) || 'N/A'}
                  </Text>
                </View>

                <View style={styles.metric}>
                  <Text style={[styles.metricLabel, { color: themeStyles.subtext }]}>
                    Reserved
                  </Text>
                  <Text style={[styles.metricValue, { color: themeStyles.text }]}>
                    ₹{riskAnalysis.reserved_for_bills?.toFixed(0) || 0}
                  </Text>
                </View>
              </View>

              {/* Alerts */}
              {riskAnalysis.alerts && riskAnalysis.alerts.length > 0 && (
                <View style={styles.alertsContainer}>
                  {riskAnalysis.alerts.map((alert, index) => (
                    <Card key={index} style={[styles.alertCard, { 
                      backgroundColor: isNormalMode ? '#fff3e0' : '#1a1a1a',
                      borderLeftColor: getRiskColor(riskAnalysis.risk_mode),
                      borderLeftWidth: 4,
                    }]}>
                      <Card.Content>
                        <Text style={[styles.alertMessage, { color: themeStyles.text }]}>
                          {alert.message}
                        </Text>
                        <Text style={[styles.alertAction, { color: themeStyles.subtext }]}>
                          {isNormalMode ? `💡 ${alert.action}` : alert.action.toUpperCase()}
                        </Text>
                      </Card.Content>
                    </Card>
                  ))}
                </View>
              )}
            </>
          )}
        </Card.Content>
      </Card>

      {/* Current Mission */}
      {currentMission && (
        <Card style={[styles.card, { backgroundColor: themeStyles.cardBg }]}>
          <Card.Content>
            <View style={styles.missionHeader}>
              <Text style={[styles.missionTitle, { color: themeStyles.text }]}>
                {isNormalMode ? '🎯 Today\'s Mission' : '⚠️ ACTIVE MISSION'}
              </Text>
              <View style={[styles.missionBadge, { 
                backgroundColor: currentMission.status === 'completed' ? '#4CAF50' : '#FF9800' 
              }]}>
                <Text style={styles.missionBadgeText}>
                  {currentMission.points_reward} pts
                </Text>
              </View>
            </View>
            <Text style={[styles.missionDescription, { color: themeStyles.text }]}>
              {currentMission.title}
            </Text>
            <View style={styles.missionProgress}>
              <View style={styles.missionProgressBar}>
                <View style={[styles.missionProgressFill, {
                  width: `${(currentMission.current_amount / currentMission.target_amount) * 100}%`,
                  backgroundColor: getRiskColor('SAFE'),
                }]} />
              </View>
              <Text style={[styles.missionProgressText, { color: themeStyles.subtext }]}>
                ₹{currentMission.current_amount} / ₹{currentMission.target_amount}
              </Text>
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Streak Display */}
      <TouchableOpacity onPress={() => navigation.navigate('Streak')}>
        <Card style={[styles.card, { backgroundColor: themeStyles.cardBg }]}>
          <Card.Content>
            <View style={styles.streakContainer}>
              <View style={styles.streakInfo}>
                <Text style={[styles.streakLabel, { color: themeStyles.text }]}>
                  {isNormalMode ? '🔥 Current Streak' : '⚡ STREAK'}
                </Text>
                <Text style={[styles.streakValue, { color: getRiskColor('WARNING') }]}>
                  {streak.current_streak} days
                </Text>
              </View>
              <View style={styles.streakStats}>
                <Text style={[styles.streakStat, { color: themeStyles.subtext }]}>
                  Best: {streak.longest_streak}
                </Text>
                <Text style={[styles.streakStat, { color: themeStyles.subtext }]}>
                  Freezes: {streak.freeze_count}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </TouchableOpacity>

      {/* Quick Actions */}
      <View style={styles.actionsContainer}>
        <Button 
          mode="contained" 
          onPress={() => navigation.navigate('Missions')}
          style={styles.actionButton}
        >
          View Missions
        </Button>
        <Button 
          mode="outlined" 
          onPress={fetchRiskAnalysis}
          loading={loading}
          disabled={loading}
          style={styles.actionButton}
        >
          Refresh
        </Button>
      </View>
    </ScrollView>
  );
}

// Theme definitions
const normalTheme = {
  background: '#f5f5f5',
  cardBg: '#ffffff',
  accentBg: '#f0f7f0',
  text: '#333333',
  subtext: '#666666',
  border: '#e0e0e0',
};

const challengeTheme = {
  background: '#000000',
  cardBg: '#1a1a1a',
  accentBg: '#0a0a0a',
  text: '#ffffff',
  subtext: '#aaaaaa',
  border: '#333333',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  message: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  modeToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modeLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modeDescription: {
    fontSize: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreLabel: {
    fontSize: 14,
  },
  score: {
    fontSize: 56,
    fontWeight: 'bold',
  },
  healthBarContainer: {
    height: 24,
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 2,
  },
  healthBar: {
    height: '100%',
    borderRadius: 10,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  status: {
    fontSize: 22,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  runwayCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  runwayLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  runwayValue: {
    fontSize: 42,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  runwaySubtext: {
    fontSize: 12,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  metric: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  alertsContainer: {
    marginTop: 16,
  },
  alertCard: {
    marginBottom: 8,
  },
  alertMessage: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  alertAction: {
    fontSize: 12,
  },
  missionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  missionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  missionBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  missionBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  missionDescription: {
    fontSize: 16,
    marginBottom: 12,
  },
  missionProgress: {
    marginTop: 8,
  },
  missionProgressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  missionProgressFill: {
    height: '100%',
  },
  missionProgressText: {
    fontSize: 12,
    textAlign: 'right',
  },
  streakContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streakInfo: {
    flex: 1,
  },
  streakLabel: {
    fontSize: 16,
    marginBottom: 4,
  },
  streakValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  streakStats: {
    alignItems: 'flex-end',
  },
  streakStat: {
    fontSize: 12,
    marginBottom: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
  },
});