import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Card, Button } from 'react-native-paper';
import { useAppStore } from '../store/useAppStore';
import * as Haptics from 'expo-haptics';

export default function StreakScreen() {
  const { userProfile, streak, useFreeze, incrementStreak } = useAppStore();
  const appMode = userProfile?.app_mode || 'normal';
  const isNormalMode = appMode === 'normal';

  const handleUseFreeze = () => {
    if (streak.freeze_count === 0) {
      Alert.alert(
        isNormalMode ? 'No Freezes Available' : 'FREEZE UNAVAILABLE',
        isNormalMode 
          ? 'You don\'t have any streak freezes. Complete missions to earn more!' 
          : 'ZERO FREEZES IN INVENTORY. ACQUIRE VIA MISSION COMPLETION.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      isNormalMode ? 'Use Streak Freeze?' : 'CONFIRM FREEZE USAGE',
      isNormalMode 
        ? 'This will protect your streak if you miss a day. Use it wisely!' 
        : 'STREAK FREEZE WILL BE CONSUMED. PROCEED?',
      [
        { text: isNormalMode ? 'Cancel' : 'ABORT', style: 'cancel' },
        { 
          text: isNormalMode ? 'Use Freeze' : 'CONFIRM', 
          onPress: () => {
            const success = useFreeze();
            if (success) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert(
                isNormalMode ? 'Freeze Activated!' : 'FREEZE ACTIVE',
                isNormalMode 
                  ? 'Your streak is now protected for the next missed day.' 
                  : 'STREAK PROTECTION ENABLED.'
              );
            }
          }
        }
      ]
    );
  };

  const getStreakEmoji = (days: number): string => {
    if (days === 0) return '💤';
    if (days < 3) return '🔥';
    if (days < 7) return '🔥🔥';
    if (days < 14) return '🔥🔥🔥';
    if (days < 30) return '🔥🔥🔥🔥';
    return '🔥🔥🔥🔥🔥';
  };

  const getStreakMessage = (days: number): string => {
    if (isNormalMode) {
      if (days === 0) return 'Let\'s start a new streak!';
      if (days < 3) return 'Great start! Keep going!';
      if (days < 7) return 'You\'re building momentum!';
      if (days < 14) return 'Impressive dedication!';
      if (days < 30) return 'You\'re on fire!';
      return 'Legendary streak! 🏆';
    } else {
      if (days === 0) return 'STREAK INACTIVE. INITIATE.';
      if (days < 3) return 'STREAK INITIATED.';
      if (days < 7) return 'MOMENTUM BUILDING.';
      if (days < 14) return 'DISCIPLINE CONFIRMED.';
      if (days < 30) return 'ELITE STATUS.';
      return 'LEGENDARY OPERATOR.';
    }
  };

  // Calculate days until next milestone
  const getNextMilestone = (current: number): { target: number; remaining: number } => {
    const milestones = [7, 14, 30, 60, 100, 365];
    const next = milestones.find(m => m > current) || 365;
    return { target: next, remaining: next - current };
  };

  const nextMilestone = getNextMilestone(streak.current_streak);

  return (
    <ScrollView 
      style={[
        styles.container,
        !isNormalMode && styles.challengeContainer
      ]}
    >
      {/* Main Streak Display */}
      <Card style={[
        styles.mainCard,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <Text style={[
            styles.emoji,
            !isNormalMode && styles.challengeEmoji
          ]}>
            {getStreakEmoji(streak.current_streak)}
          </Text>
          
          <Text style={[
            styles.streakValue,
            !isNormalMode && styles.challengeStreakValue
          ]}>
            {streak.current_streak}
          </Text>
          
          <Text style={[
            styles.streakLabel,
            !isNormalMode && styles.challengeLabel
          ]}>
            {isNormalMode ? 'Day Streak' : 'DAY STREAK'}
          </Text>

          <Text style={[
            styles.streakMessage,
            !isNormalMode && styles.challengeMessage
          ]}>
            {getStreakMessage(streak.current_streak)}
          </Text>
        </Card.Content>
      </Card>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <Card style={[
          styles.statCard,
          !isNormalMode && styles.challengeCard
        ]}>
          <Card.Content style={styles.statCardContent}>
            <Text style={[
              styles.statValue,
              !isNormalMode && styles.challengeStatValue
            ]}>
              {streak.longest_streak}
            </Text>
            <Text style={[
              styles.statLabel,
              !isNormalMode && styles.challengeStatLabel
            ]}>
              {isNormalMode ? 'Best Streak' : 'RECORD'}
            </Text>
          </Card.Content>
        </Card>

        <Card style={[
          styles.statCard,
          !isNormalMode && styles.challengeCard
        ]}>
          <Card.Content style={styles.statCardContent}>
            <Text style={[
              styles.statValue,
              !isNormalMode && styles.challengeStatValue
            ]}>
              {streak.perfect_days}
            </Text>
            <Text style={[
              styles.statLabel,
              !isNormalMode && styles.challengeStatLabel
            ]}>
              {isNormalMode ? 'Perfect Days' : 'PERFECTS'}
            </Text>
          </Card.Content>
        </Card>
      </View>

      {/* Freeze Inventory */}
      <Card style={[
        styles.freezeCard,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <View style={styles.freezeHeader}>
            <Text style={[
              styles.freezeTitle,
              !isNormalMode && styles.challengeTitle
            ]}>
              {isNormalMode ? '❄️ Streak Freezes' : '❄️ FREEZE INVENTORY'}
            </Text>
            <View style={[
              styles.freezeBadge,
              { backgroundColor: streak.freeze_count > 0 ? '#2196F3' : '#999' }
            ]}>
              <Text style={styles.freezeBadgeText}>{streak.freeze_count}</Text>
            </View>
          </View>

          <Text style={[
            styles.freezeDescription,
            !isNormalMode && styles.challengeDescription
          ]}>
            {isNormalMode 
              ? 'Freezes protect your streak if you miss a day. Use them wisely!' 
              : 'FREEZES PREVENT STREAK TERMINATION ON MISSED DAYS.'}
          </Text>

          <Button
            mode="contained"
            onPress={handleUseFreeze}
            disabled={streak.freeze_count === 0}
            style={styles.freezeButton}
          >
            {isNormalMode ? 'Activate Freeze' : 'USE FREEZE'}
          </Button>

          <Text style={[
            styles.freezeHint,
            !isNormalMode && styles.challengeHint
          ]}>
            {isNormalMode 
              ? 'Earn freezes by completing missions' 
              : 'ACQUIRE VIA MISSION COMPLETION'}
          </Text>
        </Card.Content>
      </Card>

      {/* Next Milestone */}
      <Card style={[
        styles.milestoneCard,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <Text style={[
            styles.milestoneTitle,
            !isNormalMode && styles.challengeTitle
          ]}>
            {isNormalMode ? '🎯 Next Milestone' : '🎯 NEXT TARGET'}
          </Text>

          <View style={styles.milestoneProgress}>
            <View style={styles.milestoneProgressBar}>
              <View 
                style={[
                  styles.milestoneProgressFill,
                  { 
                    width: `${(streak.current_streak / nextMilestone.target) * 100}%`,
                    backgroundColor: isNormalMode ? '#6200ee' : '#00FF00'
                  }
                ]} 
              />
            </View>
            <Text style={[
              styles.milestoneText,
              !isNormalMode && styles.challengeMilestoneText
            ]}>
              {nextMilestone.remaining} days to {nextMilestone.target}-day streak
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* How it Works */}
      <Card style={[
        styles.infoCard,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <Text style={[
            styles.infoTitle,
            !isNormalMode && styles.challengeTitle
          ]}>
            {isNormalMode ? 'ℹ️ How Streaks Work' : 'ℹ️ STREAK PROTOCOL'}
          </Text>

          <View style={styles.infoList}>
            <Text style={[
              styles.infoItem,
              !isNormalMode && styles.challengeInfoItem
            ]}>
              {isNormalMode ? '• Complete a mission each day to maintain your streak' : '• COMPLETE DAILY MISSION TO MAINTAIN'}
            </Text>
            <Text style={[
              styles.infoItem,
              !isNormalMode && styles.challengeInfoItem
            ]}>
              {isNormalMode ? '• Zero-spend days automatically count as perfect days' : '• ZERO-SPEND = AUTO PERFECT DAY'}
            </Text>
            <Text style={[
              styles.infoItem,
              !isNormalMode && styles.challengeInfoItem
            ]}>
              {isNormalMode ? '• Missing a day breaks your streak (unless you use a freeze)' : '• MISSED DAY = STREAK TERMINATED (UNLESS FREEZE ACTIVE)'}
            </Text>
            <Text style={[
              styles.infoItem,
              !isNormalMode && styles.challengeInfoItem
            ]}>
              {isNormalMode ? '• Earn freezes by completing special missions' : '• FREEZES EARNED VIA SPECIAL MISSIONS'}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* Achievements Preview */}
      <Card style={[
        styles.achievementsCard,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <Text style={[
            styles.achievementsTitle,
            !isNormalMode && styles.challengeTitle
          ]}>
            {isNormalMode ? '🏆 Streak Achievements' : '🏆 ACHIEVEMENTS'}
          </Text>

          <View style={styles.achievementsList}>
            {[
              { days: 7, icon: '🥉', name: isNormalMode ? 'Week Warrior' : 'WEEK COMPLETE', unlocked: streak.longest_streak >= 7 },
              { days: 14, icon: '🥈', name: isNormalMode ? 'Two Week Champion' : '2-WEEK OPERATOR', unlocked: streak.longest_streak >= 14 },
              { days: 30, icon: '🥇', name: isNormalMode ? 'Month Master' : 'MONTH DOMINATOR', unlocked: streak.longest_streak >= 30 },
              { days: 100, icon: '💎', name: isNormalMode ? 'Century Club' : 'CENTURY ELITE', unlocked: streak.longest_streak >= 100 },
            ].map((achievement, index) => (
              <View 
                key={index} 
                style={[
                  styles.achievementItem,
                  !achievement.unlocked && styles.achievementLocked
                ]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <View style={styles.achievementInfo}>
                  <Text style={[
                    styles.achievementName,
                    !achievement.unlocked && styles.achievementNameLocked,
                    !isNormalMode && styles.challengeAchievementName
                  ]}>
                    {achievement.name}
                  </Text>
                  <Text style={[
                    styles.achievementDays,
                    !isNormalMode && styles.challengeAchievementDays
                  ]}>
                    {achievement.days} days
                  </Text>
                </View>
                {achievement.unlocked && (
                  <Text style={styles.achievementUnlocked}>✓</Text>
                )}
              </View>
            ))}
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  challengeContainer: {
    backgroundColor: '#000000',
  },
  mainCard: {
    marginBottom: 16,
    alignItems: 'center',
    paddingVertical: 32,
  },
  challengeCard: {
    backgroundColor: '#1a1a1a',
  },
  emoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  challengeEmoji: {
    textShadowColor: '#00FF00',
    textShadowRadius: 20,
  },
  streakValue: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  challengeStreakValue: {
    color: '#00FF00',
  },
  streakLabel: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  challengeLabel: {
    color: '#aaaaaa',
    letterSpacing: 2,
  },
  streakMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginTop: 8,
  },
  challengeMessage: {
    color: '#ffffff',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
  },
  statCardContent: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  challengeStatValue: {
    color: '#FFFF00',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  challengeStatLabel: {
    color: '#aaaaaa',
  },
  freezeCard: {
    marginBottom: 16,
  },
  freezeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  freezeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  challengeTitle: {
    color: '#ffffff',
    letterSpacing: 1,
  },
  freezeBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  freezeBadgeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  freezeDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  challengeDescription: {
    color: '#cccccc',
  },
  freezeButton: {
    marginBottom: 8,
  },
  freezeHint: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  challengeHint: {
    color: '#666666',
  },
  milestoneCard: {
    marginBottom: 16,
  },
  milestoneTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  milestoneProgress: {
    marginTop: 8,
  },
  milestoneProgressBar: {
    height: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  milestoneProgressFill: {
    height: '100%',
  },
  milestoneText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  challengeMilestoneText: {
    color: '#aaaaaa',
  },
  infoCard: {
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoList: {
    gap: 8,
  },
  infoItem: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  challengeInfoItem: {
    color: '#cccccc',
  },
  achievementsCard: {
    marginBottom: 24,
  },
  achievementsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  achievementsList: {
    gap: 12,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  achievementNameLocked: {
    color: '#999',
  },
  challengeAchievementName: {
    color: '#ffffff',
  },
  achievementDays: {
    fontSize: 12,
    color: '#666',
  },
  challengeAchievementDays: {
    color: '#aaaaaa',
  },
  achievementUnlocked: {
    fontSize: 24,
    color: '#4CAF50',
  },
});