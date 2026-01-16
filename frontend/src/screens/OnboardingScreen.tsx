import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Button, Card, ProgressBar } from 'react-native-paper';
import { useAppStore } from '../store/useAppStore';
import { UserProfile } from '../types';

export default function OnboardingScreen({ navigation }: any) {
  const { setUserProfile } = useAppStore();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    currentBalance: '',
    monthlyIncome: '',
    rentAmount: '',
    rentDueDate: '',
  });

  const totalSteps = 4;
  const progress = step / totalSteps;

  /* ------------------ NAVIGATION ------------------ */

  const handleNext = () => {
    if (step === 1 && !formData.name.trim()) {
      Alert.alert('Required', 'Please enter your name');
      return;
    }

    if (step === 3 && !formData.currentBalance.trim()) {
      Alert.alert('Required', 'Please enter your current balance');
      return;
    }

    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  /* ------------------ COMPLETE ------------------ */

  const handleComplete = async () => {
    setLoading(true);

    try {
      const profile: UserProfile = {
        id: Date.now().toString(),
        name: formData.name,
        current_balance: Number(formData.currentBalance) || 0,
        average_monthly_income: Number(formData.monthlyIncome) || 0,
        fixed_costs: formData.rentAmount
          ? [
              {
                id: '1',
                name: 'Rent',
                amount: Number(formData.rentAmount),
                due_date: Number(formData.rentDueDate) || 1,
                category: 'housing',
              },
            ]
          : [],
        app_mode: 'normal',
        onboarding_complete: true,
        points: 0,
        level: 1,
      };

      setUserProfile(profile);

      Alert.alert(
        'Setup Complete 🎉',
        'Your LifeSaver Wallet is ready.',
        [{ text: 'Get Started', onPress: () => navigation.replace('Home') }]
      );
    } catch (err) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ------------------ STEPS ------------------ */

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Welcome to LifeSaver Wallet</Text>
            <Text style={styles.stepDescription}>
              Let’s get you set up.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Your name"
              value={formData.name}
              onChangeText={(text) =>
                setFormData({ ...formData, name: text })
              }
            />
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>SMS Permission</Text>
            <Text style={styles.stepDescription}>
              We read bank SMS to track spending automatically.
              {'\n\n'}
              🔒 Data stays on your phone{'\n'}
              🚫 No server uploads{'\n'}
              ✅ You can revoke anytime
            </Text>

            <View style={styles.permissionBox}>
              <Text style={styles.permissionText}>
                Permission: READ_SMS
              </Text>
              <Text style={styles.permissionSubtext}>
                Used to detect bank transactions
              </Text>
            </View>
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Current Balance</Text>
            <Text style={styles.stepDescription}>
              This helps us calculate your runway.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Current Balance (₹)"
              keyboardType="numeric"
              value={formData.currentBalance}
              onChangeText={(text) =>
                setFormData({ ...formData, currentBalance: text })
              }
            />

            <TextInput
              style={styles.input}
              placeholder="Average Monthly Income (₹) – Optional"
              keyboardType="numeric"
              value={formData.monthlyIncome}
              onChangeText={(text) =>
                setFormData({ ...formData, monthlyIncome: text })
              }
            />
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Fixed Costs</Text>
            <Text style={styles.stepDescription}>
              Add recurring expenses like rent.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Monthly Rent (₹) – Optional"
              keyboardType="numeric"
              value={formData.rentAmount}
              onChangeText={(text) =>
                setFormData({ ...formData, rentAmount: text })
              }
            />

            <TextInput
              style={styles.input}
              placeholder="Rent Due Date (1–31)"
              keyboardType="numeric"
              value={formData.rentDueDate}
              onChangeText={(text) =>
                setFormData({ ...formData, rentDueDate: text })
              }
            />
          </View>
        );

      default:
        return null;
    }
  };

  /* ------------------ UI ------------------ */

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <ProgressBar
            progress={progress}
            color="#6200ee"
            style={styles.progressBar}
          />

          <Text style={styles.stepIndicator}>
            Step {step} of {totalSteps}
          </Text>

          {renderStep()}

          <View style={styles.buttonContainer}>
            {step > 1 && (
              <Button mode="outlined" onPress={handleBack} style={styles.button}>
                Back
              </Button>
            )}

            {step < totalSteps ? (
              <Button mode="contained" onPress={handleNext} style={styles.button}>
                Next
              </Button>
            ) : (
              <Button
                mode="contained"
                onPress={handleComplete}
                loading={loading}
                disabled={loading}
                style={styles.button}
              >
                Complete Setup
              </Button>
            )}
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

/* ------------------ STYLES ------------------ */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  card: {
    marginTop: 20,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 16,
  },
  stepIndicator: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  stepContainer: {
    marginBottom: 32,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  stepDescription: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  permissionBox: {
    backgroundColor: '#e8f5e9',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  permissionText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  permissionSubtext: {
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});
