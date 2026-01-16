import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Button, Chip } from 'react-native-paper';
import { useAppStore } from '../store/useAppStore';
import { apiService } from '../services/api';
import { Mission } from '../types';

/**
 * Convert hex color (#RRGGBB) to rgba()
 * React Native DOES NOT support #RRGGBBAA
 */
const hexToRgba = (hex: string, alpha: number) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export default function MissionsScreen() {
  const { 
    userProfile, 
    currentMission, 
    missions, 
    setCurrentMission, 
    completeMission,
    addPoints 
  } = useAppStore();

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);

  const appMode = userProfile?.app_mode || 'normal';
  const isNormalMode = appMode === 'normal';

  useEffect(() => {
    loadMissions();
  }, []);

  const loadMissions = async () => {
    try {
      setLoading(true);
      await apiService.getMissions();
    } catch (error) {
      console.error('Error loading missions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadMissions();
  };

  const handleGenerateNewMission = async () => {
    try {
      setLoading(true);
      const newMission = await apiService.generateMission();
      setCurrentMission(newMission);
    } catch (error) {
      console.error('Error generating mission:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteMission = (missionId: string) => {
    completeMission(missionId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'in_progress': return '#FF9800';
      case 'failed': return '#F44336';
      default: return '#999999';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return '✅';
      case 'in_progress': return '⏳';
      case 'failed': return '❌';
      default: return '📋';
    }
  };

  const renderMissionCard = (mission: Mission, isCurrent = false) => {
    const statusColor = getStatusColor(mission.status);

    return (
      <Card 
        key={mission.id} 
        style={[
          styles.missionCard,
          isCurrent && styles.currentMissionCard,
          !isNormalMode && styles.challengeMissionCard
        ]}
      >
        <Card.Content>
          <View style={styles.missionCardHeader}>
            <View style={styles.missionInfo}>
              <Text style={[
                styles.missionCategory,
                !isNormalMode && styles.challengeText
              ]}>
                {mission.category.toUpperCase()}
              </Text>
              <Text style={[
                styles.missionTitle,
                !isNormalMode && styles.challengeTitle
              ]}>
                {mission.title}
              </Text>
            </View>

            <View style={styles.missionReward}>
              <Text style={[
                styles.pointsText,
                !isNormalMode && styles.challengePoints
              ]}>
                +{mission.points_reward}
              </Text>
              <Text style={[
                styles.pointsLabel,
                !isNormalMode && styles.challengeLabel
              ]}>
                {isNormalMode ? 'points' : 'PTS'}
              </Text>
            </View>
          </View>

          <Text style={[
            styles.missionDescription,
            !isNormalMode && styles.challengeDescription
          ]}>
            {mission.description}
          </Text>

          {/* Progress */}
          <View style={styles.progressSection}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(
                      (mission.current_amount / mission.target_amount) * 100,
                      100
                    )}%`,
                    backgroundColor: statusColor,
                  },
                ]}
              />
            </View>
            <Text style={[
              styles.progressText,
              !isNormalMode && styles.challengeText
            ]}>
              ₹{mission.current_amount.toFixed(0)} / ₹{mission.target_amount.toFixed(0)}
            </Text>
          </View>

          {/* Status & Deadline */}
          <View style={styles.missionFooter}>
            <Chip
              icon={() => <Text>{getStatusIcon(mission.status)}</Text>}
              style={[
                styles.statusChip,
                { backgroundColor: hexToRgba(statusColor, 0.12) }
              ]}
              textStyle={{ color: statusColor }}
            >
              {mission.status.replace('_', ' ').toUpperCase()}
            </Chip>

            <Text style={[
              styles.deadline,
              !isNormalMode && styles.challengeDeadline
            ]}>
              {isNormalMode ? 'Due: ' : 'DEADLINE: '}
              {new Date(mission.deadline).toLocaleDateString()}
            </Text>
          </View>

          {isCurrent && mission.status === 'in_progress' && (
            <Button
              mode="contained"
              onPress={() => handleCompleteMission(mission.id)}
              style={styles.actionButton}
              disabled={mission.current_amount < mission.target_amount}
            >
              {isNormalMode ? 'Complete Mission' : 'CLAIM REWARD'}
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  };

  return (
    <ScrollView
      style={[
        styles.container,
        !isNormalMode && styles.challengeContainer
      ]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <Card style={[
        styles.statsCard,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <Text style={[
            styles.statsTitle,
            !isNormalMode && styles.challengeTitle
          ]}>
            {isNormalMode ? '🎯 Mission Stats' : '⚡ COMBAT STATS'}
          </Text>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[
                styles.statValue,
                !isNormalMode && styles.challengeStatValue
              ]}>
                {missions.filter(m => m.status === 'completed').length}
              </Text>
              <Text style={[
                styles.statLabel,
                !isNormalMode && styles.challengeLabel
              ]}>
                Completed
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[
                styles.statValue,
                !isNormalMode && styles.challengeStatValue
              ]}>
                {missions.filter(m => m.status === 'in_progress').length}
              </Text>
              <Text style={[
                styles.statLabel,
                !isNormalMode && styles.challengeLabel
              ]}>
                Active
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[
                styles.statValue,
                !isNormalMode && styles.challengeStatValue
              ]}>
                {missions.reduce(
                  (sum, m) => sum + (m.status === 'completed' ? m.points_reward : 0),
                  0
                )}
              </Text>
              <Text style={[
                styles.statLabel,
                !isNormalMode && styles.challengeLabel
              ]}>
                Total Points
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {currentMission && (
        <>
          <Text style={[
            styles.sectionTitle,
            !isNormalMode && styles.challengeSectionTitle
          ]}>
            {isNormalMode ? '🔥 Current Mission' : '⚠️ ACTIVE MISSION'}
          </Text>
          {renderMissionCard(currentMission, true)}
        </>
      )}

      {!currentMission && (
        <Button
          mode="contained"
          onPress={handleGenerateNewMission}
          loading={loading}
          disabled={loading}
          style={styles.generateButton}
        >
          {isNormalMode ? 'Generate New Mission' : 'REQUEST MISSION'}
        </Button>
      )}

      <Text style={[
        styles.sectionTitle,
        !isNormalMode && styles.challengeSectionTitle
      ]}>
        {isNormalMode ? '📚 Mission History' : '📊 MISSION LOG'}
      </Text>

      {missions.length === 0 ? (
        <Card style={[
          styles.emptyCard,
          !isNormalMode && styles.challengeCard
        ]}>
          <Card.Content>
            <Text style={[
              styles.emptyText,
              !isNormalMode && styles.challengeText
            ]}>
              {isNormalMode
                ? 'No missions yet. Generate your first mission to start earning points!'
                : 'NO MISSION DATA. INITIATE FIRST MISSION.'}
            </Text>
          </Card.Content>
        </Card>
      ) : (
        missions
          .sort(
            (a, b) =>
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
          )
          .map(mission => renderMissionCard(mission))
      )}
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
  statsCard: {
    marginBottom: 16,
  },
  challengeCard: {
    backgroundColor: '#1a1a1a',
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  challengeTitle: {
    color: '#ffffff',
    letterSpacing: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  challengeStatValue: {
    color: '#00FF00',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  challengeLabel: {
    color: '#aaaaaa',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 16,
    color: '#333',
  },
  challengeSectionTitle: {
    color: '#ffffff',
    letterSpacing: 1.5,
  },
  missionCard: {
    marginBottom: 12,
    elevation: 2,
  },
  currentMissionCard: {
    borderWidth: 2,
    borderColor: '#6200ee',
  },
  challengeMissionCard: {
    backgroundColor: '#1a1a1a',
    borderColor: '#00FF00',
  },
  missionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  missionInfo: {
    flex: 1,
  },
  missionCategory: {
    fontSize: 10,
    color: '#999',
    fontWeight: '600',
    marginBottom: 4,
  },
  challengeText: {
    color: '#aaaaaa',
  },
  missionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  missionReward: {
    alignItems: 'flex-end',
  },
  pointsText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  challengePoints: {
    color: '#FFFF00',
  },
  pointsLabel: {
    fontSize: 10,
    color: '#666',
  },
  missionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  challengeDescription: {
    color: '#cccccc',
  },
  progressSection: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  missionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  statusChip: {
    height: 28,
  },
  deadline: {
    fontSize: 12,
    color: '#666',
  },
  challengeDeadline: {
    color: '#FF0000',
    fontWeight: 'bold',
  },
  actionButton: {
    marginTop: 12,
  },
  generateButton: {
    marginBottom: 16,
  },
  emptyCard: {
    padding: 24,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
  },
});
