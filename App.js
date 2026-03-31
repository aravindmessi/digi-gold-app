import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/Ionicons';

// Auth Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import SignupScreen from './src/screens/auth/SignupScreen';

// Main Screens
import HomeScreen from './src/screens/main/HomeScreen';
import BuySellScreen from './src/screens/main/BuySellScreen';
import TransactionsScreen from './src/screens/main/TransactionsScreen';
import ProfileScreen from './src/screens/main/ProfileScreen';

// Context
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { GoldProvider } from './src/context/GoldContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

/* =========================
   TABS (NO HEADER HERE)
========================= */
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, // 🚨 VERY IMPORTANT

        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Buy/Sell') {
            iconName = focused ? 'swap-horizontal' : 'swap-horizontal-outline';
          } else if (route.name === 'Transactions') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },

        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#1C1C1E',
          borderTopColor: '#2C2C2E',
          height: 60,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Buy/Sell" component={BuySellScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/* =========================
   DRAWER (CONTROLS HEADER)
========================= */
function DrawerNavigator() {
  return (
    <Drawer.Navigator
      screenOptions={({ navigation }) => ({
        drawerPosition: 'right',

        // ✅ HAMBURGER ICON (TOP RIGHT)
        headerRight: () => (
          <Icon
            name="menu"
            size={26}
            color="#FFD700"
            style={{ marginRight: 15 }}
            onPress={() => navigation.openDrawer()}
          />
        ),

        headerStyle: {
          backgroundColor: '#1C1C1E',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Drawer.Screen name="Home" component={MainTabs} />
    </Drawer.Navigator>
  );
}

/* =========================
   APP NAVIGATOR (AUTH FLOW)
========================= */
function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="MainApp" component={DrawerNavigator} />
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

/* =========================
   ROOT APP
========================= */
export default function App() {
  return (
    <AuthProvider>
      <GoldProvider>
        <AppNavigator />
      </GoldProvider>
    </AuthProvider>
  );
}