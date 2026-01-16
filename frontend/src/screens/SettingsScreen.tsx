import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { List, Switch, Divider } from 'react-native-paper';
import { useTransactionStore } from '../store/useTransactionStore';

export default function SettingsScreen() {
  const [smsPermission, setSmsPermission] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<boolean>(true);
  const { clearData } = useTransactionStore();

  const handleSmsToggle = (value: boolean) => {
    setSmsPermission(value);
    Alert.alert(
      'SMS Permission',
      value ? 'SMS reading enabled' : 'SMS reading disabled',
      [{ text: 'OK' }]
    );
  };

  const handleNotificationsToggle = (value: boolean) => {
    setNotifications(value);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all transactions and settings? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => {
            clearData();
            Alert.alert('Success', 'All data has been cleared');
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <List.Section>
        <List.Subheader>Permissions</List.Subheader>
        <List.Item
          title="SMS Access"
          description="Allow app to read bank SMS messages"
          left={(props) => <List.Icon {...props} icon="message-text" />}
          right={() => (
            <Switch 
              value={smsPermission} 
              onValueChange={handleSmsToggle}
            />
          )}
        />
        <Divider />
        <List.Item
          title="Notifications"
          description="Receive alerts about financial health"
          left={(props) => <List.Icon {...props} icon="bell" />}
          right={() => (
            <Switch 
              value={notifications} 
              onValueChange={handleNotificationsToggle}
            />
          )}
        />
      </List.Section>

      <Divider />

      <List.Section>
        <List.Subheader>Data & Privacy</List.Subheader>
        <List.Item
          title="Clear All Data"
          description="Delete all transactions and settings"
          left={(props) => <List.Icon {...props} icon="delete" color="#F44336" />}
          onPress={handleClearData}
        />
        <Divider />
        <List.Item
          title="Data Processing"
          description="All data is processed locally on your device"
          left={(props) => <List.Icon {...props} icon="shield-check" />}
        />
      </List.Section>

      <Divider />

      <List.Section>
        <List.Subheader>About</List.Subheader>
        <List.Item
          title="Version"
          description="1.0.0 (MVP)"
          left={(props) => <List.Icon {...props} icon="information" />}
        />
        <Divider />
        <List.Item
          title="LifeSaver Wallet"
          description="Financial safety and crisis prevention system"
          left={(props) => <List.Icon {...props} icon="wallet" />}
        />
      </List.Section>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});