import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import HomeScreen from './src/screens/HomeScreen';
import RestaurantListScreen from './src/screens/RestaurantListScreen';
import RestaurantScreen from './src/screens/RestaurantScreen';
import MenuScreen from './src/screens/MenuScreen';
import BookingScreen from './src/screens/BookingScreen';
import BookingHistoryScreen from './src/screens/BookingHistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import FavoriteRestaurantsScreen from './src/screens/FavoriteRestaurantsScreen';
import FavoriteFoodsScreen from './src/screens/FavoriteFoodsScreen';
import PaymentHistoryScreen from './src/screens/PaymentHistoryScreen';

// Import services
import AuthService from './src/services/authService';
import LoadingScreen from './src/components/LoadingScreen';

// Import theme
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Main app content after authentication
function MainApp({ user, onLogout }) {
  const { currentTheme } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Restaurants':
              iconName = focused ? 'restaurant' : 'restaurant-outline';
              break;
            case 'Bookings':
              iconName = focused ? 'calendar' : 'calendar-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'home-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: currentTheme.primary,
        tabBarInactiveTintColor: currentTheme.textSecondary,
        tabBarStyle: {
          backgroundColor: currentTheme.tabBarBackground,
          borderTopWidth: 1,
          borderTopColor: currentTheme.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home">
        {(props) => <HomeScreen {...props} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Restaurants">
        {(props) => <RestaurantListScreen {...props} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Bookings">
        {(props) => <BookingHistoryScreen {...props} user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Profile">
        {(props) => <ProfileScreen {...props} user={user} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

// Auth stack for login/signup
function AuthStack({ onAuthSuccess }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login">
        {(props) => <LoginScreen {...props} onAuthSuccess={onAuthSuccess} />}
      </Stack.Screen>
      <Stack.Screen name="Signup">
        {(props) => <SignupScreen {...props} onAuthSuccess={onAuthSuccess} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

// Main app stack including restaurant details and booking screens
function AppStack({ user, onLogout }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main">
        {(props) => <MainApp {...props} user={user} onLogout={onLogout} />}
      </Stack.Screen>
      <Stack.Screen name="Restaurant">
        {(props) => <RestaurantScreen {...props} user={user} />}
      </Stack.Screen>
      <Stack.Screen name="Menu">
        {(props) => <MenuScreen {...props} user={user} />}
      </Stack.Screen>
      <Stack.Screen name="Booking">
        {(props) => <BookingScreen {...props} user={user} />}
      </Stack.Screen>
      <Stack.Screen name="Payment">
        {(props) => <PaymentScreen {...props} user={user} />}
      </Stack.Screen>
      <Stack.Screen name="FavoriteRestaurants">
        {(props) => <FavoriteRestaurantsScreen {...props} user={user} />}
      </Stack.Screen>
      <Stack.Screen name="FavoriteFoods">
        {(props) => <FavoriteFoodsScreen {...props} user={user} />}
      </Stack.Screen>
      <Stack.Screen name="BookingHistory">
        {(props) => <BookingHistoryScreen {...props} user={user} />}
      </Stack.Screen>
      <Stack.Screen name="PaymentHistory">
        {(props) => <PaymentHistoryScreen {...props} user={user} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

// App content that uses theme
function AppContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { currentTheme, isDarkMode } = useTheme();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const authStatus = await AuthService.isLoggedIn();
      if (authStatus.isLoggedIn) {
        setUser(authStatus.user);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await AuthService.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <StatusBar 
        barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
        backgroundColor={currentTheme.statusBarBackground} 
      />
      {isAuthenticated ? (
        <AppStack user={user} onLogout={handleLogout} />
      ) : (
        <AuthStack onAuthSuccess={handleAuthSuccess} />
      )}
    </NavigationContainer>
  );
}

// Main App component wrapped with ThemeProvider
export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
