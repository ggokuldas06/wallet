import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';

// Import Screens
import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import MissionsScreen from '../screens/MissionsScreen';
import StreakScreen from '../screens/StreakScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';

import { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function NavButton({ title, icon, onPress }: { title: string; icon?: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.navButton}>
      {icon && <Text style={styles.navIcon}>{icon}</Text>}
      <Text style={styles.navButtonText}>{title}</Text>
    </TouchableOpacity>
  );
}

function HeaderRight() {
  const navigation = useNavigation();
  
  return (
    <View style={styles.headerRight}>
      <NavButton 
        icon="🏠" 
        title="" 
        onPress={() => navigation.navigate('Home' as never)} 
      />
      <NavButton 
        icon="🎯" 
        title="" 
        onPress={() => navigation.navigate('Missions' as never)} 
      />
      <NavButton 
        icon="🔥" 
        title="" 
        onPress={() => navigation.navigate('Streak' as never)} 
      />
      <NavButton 
        icon="⚙️" 
        title="" 
        onPress={() => navigation.navigate('Settings' as never)} 
      />
    </View>
  );
}

export default function AppNavigator() {
  const { userProfile, loadFromStorage } = useAppStore();

  useEffect(() => {
    // Load persisted data on app start
    loadFromStorage();
  }, []);

  const initialRouteName = userProfile?.onboarding_complete ? 'Home' : 'Onboarding';

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerStyle: {
          backgroundColor: '#6200ee',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerRight: () => <HeaderRight />,
      }}
    >
      <Stack.Screen 
        name="Onboarding" 
        component={OnboardingScreen}
        options={{ 
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      
      <Stack.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'LifeSaver Wallet' }}
      />
      
      <Stack.Screen 
        name="Transactions" 
        component={TransactionsScreen}
        options={{ title: 'Transactions' }}
      />
      
      <Stack.Screen 
        name="Missions" 
        component={MissionsScreen}
        options={{ title: 'Missions' }}
      />
      
      <Stack.Screen 
        name="Streak" 
        component={StreakScreen}
        options={{ title: 'Streak' }}
      />
      
      <Stack.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
      
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: 'row',
    marginRight: 8,
    gap: 4,
  },
  navButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  navIcon: {
    fontSize: 20,
  },
  navButtonText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
  },
});