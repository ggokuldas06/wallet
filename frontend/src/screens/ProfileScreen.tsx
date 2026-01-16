import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { Card, Button, Divider } from 'react-native-paper';
import { useAppStore } from '../store/useAppStore';

export default function ProfileScreen() {
  const { userProfile, setUserProfile, updateBalance } = useAppStore();
  const [editMode, setEditMode] = useState(false);
  const [balanceInput, setBalanceInput] = useState(
    userProfile?.manual_balance_override?.toString() || userProfile?.current_balance?.toString() || ''
  );

  const appMode = userProfile?.app_mode || 'normal';
  const isNormalMode = appMode === 'normal';

  if (!userProfile) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.message}>No profile found. Complete onboarding first.</Text>
      </View>
    );
  }

  const handleUpdateBalance = () => {
    const newBalance = parseFloat(balanceInput);
    if (isNaN(newBalance) || newBalance < 0) {
      Alert.alert('Invalid Balance', 'Please enter a valid positive number');
      return;
    }

    updateBalance(newBalance);
    setEditMode(false);
    Alert.alert(
      isNormalMode ? 'Balance Updated' : 'BALANCE UPDATED',
      isNormalMode 
        ? `Your balance has been updated to ₹${newBalance.toFixed(2)}` 
        : `NEW BALANCE: ₹${newBalance.toFixed(2)}`
    );
  };

  const getLevelProgress = () => {
    const pointsForNextLevel = (userProfile.level + 1) * 1000;
    const pointsInCurrentLevel = userProfile.points % 1000;
    return (pointsInCurrentLevel / 1000) * 100;
  };

  return (
    <ScrollView 
      style={[
        styles.container,
        !isNormalMode && styles.challengeContainer
      ]}
    >
      {/* User Header */}
      <Card style={[
        styles.headerCard,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <View style={styles.avatarContainer}>
            <View style={[
              styles.avatar,
              { backgroundColor: isNormalMode ? '#6200ee' : '#00FF00' }
            ]}>
              <Text style={styles.avatarText}>
                {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : 'U'}
              </Text>
            </View>
          </View>

          <Text style={[
            styles.userName,
            !isNormalMode && styles.challengeText
          ]}>
            {userProfile.name || 'User'}
          </Text>

          <View style={styles.levelContainer}>
            <Text style={[
              styles.levelText,
              !isNormalMode && styles.challengeLevelText
            ]}>
              {isNormalMode ? 'Level' : 'LVL'} {userProfile.level}
            </Text>
            <Text style={[
              styles.pointsText,
              !isNormalMode && styles.challengePointsText
            ]}>
              {userProfile.points} {isNormalMode ? 'pts' : 'PTS'}
            </Text>
          </View>

          {/* Level Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View 
              style={[
                styles.progressBar,
                { 
                  width: `${getLevelProgress()}%`,
                  backgroundColor: isNormalMode ? '#6200ee' : '#00FF00'
                }
              ]} 
            />
          </View>
          <Text style={[
            styles.progressText,
            !isNormalMode && styles.challengeSubtext
          ]}>
            {1000 - (userProfile.points % 1000)} {isNormalMode ? 'points to next level' : 'PTS TO NEXT LVL'}
          </Text>
        </Card.Content>
      </Card>

      {/* Balance Management */}
      <Card style={[
        styles.card,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <Text style={[
            styles.sectionTitle,
            !isNormalMode && styles.challengeSectionTitle
          ]}>
            {isNormalMode ? '💰 Balance Management' : '💰 BALANCE CONTROL'}
          </Text>

          <View style={styles.balanceRow}>
            <Text style={[
              styles.balanceLabel,
              !isNormalMode && styles.challengeLabel
            ]}>
              Current Balance:
            </Text>
            <Text style={[
              styles.balanceValue,
              !isNormalMode && styles.challengeValue
            ]}>
              ₹{(userProfile.manual_balance_override || userProfile.current_balance).toFixed(2)}
            </Text>
          </View>

          {editMode ? (
            <View style={styles.editContainer}>
              <TextInput
                style={[
                  styles.input,
                  !isNormalMode && styles.challengeInput
                ]}
                placeholder="Enter new balance"
                keyboardType="numeric"
                value={balanceInput}
                onChangeText={setBalanceInput}
                placeholderTextColor={isNormalMode ? '#999' : '#666'}
              />
              <View style={styles.editButtons}>
                <Button 
                  mode="outlined" 
                  onPress={() => setEditMode(false)}
                  style={styles.editButton}
                >
                  Cancel
                </Button>
                <Button 
                  mode="contained" 
                  onPress={handleUpdateBalance}
                  style={styles.editButton}
                >
                  Update
                </Button>
              </View>
            </View>
          ) : (
            <Button 
              mode="outlined" 
              onPress={() => setEditMode(true)}
              style={styles.actionButton}
            >
              {isNormalMode ? 'Update Balance' : 'MODIFY BALANCE'}
            </Button>
          )}

          <Text style={[
            styles.hint,
            !isNormalMode && styles.challengeHint
          ]}>
            {isNormalMode 
              ? 'Update this if SMS calculations have errors' 
              : 'USE IF SMS CALCULATION INCORRECT'}
          </Text>
        </Card.Content>
      </Card>

      {/* Financial Stats */}
      <Card style={[
        styles.card,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <Text style={[
            styles.sectionTitle,
            !isNormalMode && styles.challengeSectionTitle
          ]}>
            {isNormalMode ? '📊 Financial Overview' : '📊 FINANCIAL DATA'}
          </Text>

          <View style={styles.statsGrid}>
            <View style={styles.statRow}>
              <Text style={[
                styles.statLabel,
                !isNormalMode && styles.challengeLabel
              ]}>
                Monthly Income:
              </Text>
              <Text style={[
                styles.statValue,
                !isNormalMode && styles.challengeValue
              ]}>
                ₹{userProfile.average_monthly_income?.toFixed(0) || '0'}
              </Text>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.statRow}>
              <Text style={[
                styles.statLabel,
                !isNormalMode && styles.challengeLabel
              ]}>
                Fixed Costs:
              </Text>
              <Text style={[
                styles.statValue,
                !isNormalMode && styles.challengeValue
              ]}>
                ₹{userProfile.fixed_costs?.reduce((sum, cost) => sum + cost.amount, 0).toFixed(0) || '0'}
              </Text>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.statRow}>
              <Text style={[
                styles.statLabel,
                !isNormalMode && styles.challengeLabel
              ]}>
                App Mode:
              </Text>
              <Text style={[
                styles.statValue,
                { color: isNormalMode ? '#4CAF50' : '#FF0000' }
              ]}>
                {isNormalMode ? 'Normal' : 'Challenge'}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Fixed Costs */}
      {userProfile.fixed_costs && userProfile.fixed_costs.length > 0 && (
        <Card style={[
          styles.card,
          !isNormalMode && styles.challengeCard
        ]}>
          <Card.Content>
            <Text style={[
              styles.sectionTitle,
              !isNormalMode && styles.challengeSectionTitle
            ]}>
              {isNormalMode ? '🏠 Fixed Costs' : '🏠 FIXED EXPENSES'}
            </Text>

            {userProfile.fixed_costs.map((cost, index) => (
              <View key={index} style={styles.costItem}>
                <View style={styles.costInfo}>
                  <Text style={[
                    styles.costName,
                    !isNormalMode && styles.challengeText
                  ]}>
                    {cost.name}
                  </Text>
                  <Text style={[
                    styles.costDue,
                    !isNormalMode && styles.challengeSubtext
                  ]}>
                    {isNormalMode ? 'Due:' : 'DUE:'} {cost.due_date}th of month
                  </Text>
                </View>
                <Text style={[
                  styles.costAmount,
                  !isNormalMode && styles.challengeValue
                ]}>
                  ₹{cost.amount.toFixed(0)}
                </Text>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Achievements Preview */}
      <Card style={[
        styles.card,
        !isNormalMode && styles.challengeCard
      ]}>
        <Card.Content>
          <Text style={[
            styles.sectionTitle,
            !isNormalMode && styles.challengeSectionTitle
          ]}>
            {isNormalMode ? '🏆 Recent Achievements' : '🏆 ACHIEVEMENTS'}
          </Text>

          <Text style={[
            styles.comingSoon,
            !isNormalMode && styles.challengeComingSoon
          ]}>
            {isNormalMode 
              ? 'Achievement system coming soon!' 
              : 'ACHIEVEMENT SYSTEM: UNDER DEVELOPMENT'}
          </Text>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  headerCard: {
    marginBottom: 16,
    alignItems: 'center',
  },
  challengeCard: {
    backgroundColor: '#1a1a1a',
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  challengeText: {
    color: '#ffffff',
  },
  levelContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  levelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  challengeLevelText: {
    color: '#00FF00',
  },
  pointsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  challengePointsText: {
    color: '#FFFF00',
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBar: {
    height: '100%',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
  },
  challengeSubtext: {
    color: '#aaaaaa',
  },
  card: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  challengeSectionTitle: {
    color: '#ffffff',
    letterSpacing: 1,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#666',
  },
  challengeLabel: {
    color: '#aaaaaa',
  },
  balanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  challengeValue: {
    color: '#00FF00',
  },
  editContainer: {
    marginTop: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  challengeInput: {
    backgroundColor: '#2a2a2a',
    borderColor: '#444',
    color: '#ffffff',
  },
  editButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    flex: 1,
  },
  actionButton: {
    marginTop: 8,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  challengeHint: {
    color: '#666666',
  },
  statsGrid: {
    gap: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  divider: {
    marginVertical: 8,
  },
  costItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  costInfo: {
    flex: 1,
  },
  costName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  costDue: {
    fontSize: 12,
    color: '#666',
  },
  costAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF9800',
  },
  comingSoon: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  challengeComingSoon: {
    color: '#666666',
  },
});