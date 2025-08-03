import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthService from '../services/authService';
import { useTheme } from '../context/ThemeContext';

const ProfileScreen = ({ navigation, onLogout, user }) => {
  const { currentTheme, toggleTheme, isDarkMode } = useTheme();
  const [userData, setUserData] = useState(user || null);
  const [userStats, setUserStats] = useState({
    totalBookings: 0,
    favorites: 0,
    rating: 0,
  });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => {
    if (user) {
      setUserData(user);
      fetchUserStats();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const result = await AuthService.getProfile();
      if (result.success) {
        setUserData(result.user);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async () => {
    try {
      const bookingsResult = await AuthService.getBookings();
      const favoriteRestaurantsResult = await AuthService.getFavoriteRestaurants();
      const favoriteFoodsResult = await AuthService.getFavoriteFoods();
      
      let totalBookings = 0;
      let avgRating = 0;
      let favoritesCount = 0;
      
      if (bookingsResult.success) {
        const bookings = bookingsResult.bookings;
        const completedBookings = bookings.filter(booking => booking.status === 'Completed');
        totalBookings = bookings.length;
        
        // Calculate average rating (placeholder logic)
        avgRating = completedBookings.length > 0 ? 4.5 : 0;
      }
      
      // Count total favorites (restaurants + foods)
      if (favoriteRestaurantsResult.success) {
        favoritesCount += favoriteRestaurantsResult.favorites.length;
      }
      
      if (favoriteFoodsResult.success) {
        favoritesCount += favoriteFoodsResult.favorites.length;
      }
      
      setUserStats({
        totalBookings,
        favorites: favoritesCount,
        rating: avgRating,
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUserProfile();
    await fetchUserStats();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          onPress: () => {
            if (onLogout) {
              onLogout();
            }
          }
        },
      ]
    );
  };

  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Profile editing feature will be available soon!');
  };

  const menuItems = [
    {
      title: 'Booking History',
      icon: 'time',
      onPress: () => navigation.navigate('BookingHistory'),
    },
    {
      title: 'Favorite Restaurants',
      icon: 'heart',
      onPress: () => navigation.navigate('FavoriteRestaurants'),
    },
    {
      title: 'Favorite Foods',
      icon: 'fast-food',
      onPress: () => navigation.navigate('FavoriteFoods'),
    },
    {
      title: 'Payment History',
      icon: 'card',
      onPress: () => navigation.navigate('PaymentHistory'),
    },
    {
      title: 'Notifications',
      icon: 'notifications',
      onPress: () => Alert.alert('Feature Coming Soon', 'This feature will be available in a future update.'),
    },
    {
      title: 'Help & Support',
      icon: 'help-circle',
      onPress: () => Alert.alert('Help & Support', 'For support, please contact us at support@foodbooking.com'),
    },
    {
      title: 'Settings',
      icon: 'settings',
      onPress: () => Alert.alert('Feature Coming Soon', 'This feature will be available in a future update.'),
    },
  ];

  const renderMenuItem = (item, index) => (
    <TouchableOpacity
      key={index}
      style={[styles.menuItem, { borderBottomColor: currentTheme.border }]}
      onPress={item.onPress}
    >
      <View style={styles.menuItemLeft}>
        <Ionicons name={item.icon} size={24} color="#FF6347" />
        <Text style={[styles.menuItemText, { color: currentTheme.text }]}>{item.title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={currentTheme.subText} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.background }]}>
      <StatusBar 
        barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
        backgroundColor={currentTheme.statusBarBackground || currentTheme.background} 
      />
      
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF6347']}
            tintColor="#FF6347"
          />
        }
      >
        <View style={[styles.header, { backgroundColor: currentTheme.surface }]}>
          <View style={styles.profileCircle}>
            <Text style={styles.profileInitials}>
              {userData?.name ? userData.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
            </Text>
          </View>
          <Text style={[styles.userName, { color: currentTheme.text }]}>{userData?.name || 'User'}</Text>
          <Text style={[styles.userEmail, { color: currentTheme.subText }]}>{userData?.email || 'user@example.com'}</Text>
          <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
            <Ionicons name="pencil" size={16} color="#FF6347" />
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.statsContainer, { backgroundColor: currentTheme.surface }]}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userStats.totalBookings}</Text>
            <Text style={[styles.statLabel, { color: currentTheme.subText }]}>Total Bookings</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: currentTheme.border }]} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userStats.favorites}</Text>
            <Text style={[styles.statLabel, { color: currentTheme.subText }]}>Favorites</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: currentTheme.border }]} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{userStats.rating.toFixed(1)}</Text>
            <Text style={[styles.statLabel, { color: currentTheme.subText }]}>Rating</Text>
          </View>
        </View>

        <View style={[styles.menuContainer, { backgroundColor: currentTheme.surface }]}>
          {menuItems.map(renderMenuItem)}
          
          {/* Theme Toggle */}
          <View style={[styles.menuItem, { backgroundColor: currentTheme.surface }]}>
            <View style={styles.menuItemLeft}>
              <Ionicons name={isDarkMode ? 'moon' : 'sunny'} size={24} color="#FF6347" />
              <Text style={[styles.menuItemText, { color: currentTheme.text }]}>
                {isDarkMode ? 'Dark Mode' : 'Light Mode'}
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: '#FF6347' }}
              thumbColor={isDarkMode ? '#fff' : '#f4f3f4'}
              ios_backgroundColor="#3e3e3e"
            />
          </View>
        </View>

        <View style={styles.appInfo}>
          <Text style={[styles.appVersion, { color: currentTheme.subText }]}>Version 1.0.0</Text>
          <Text style={[styles.appName, { color: currentTheme.text }]}>FoodBooking App</Text>
        </View>

        <TouchableOpacity style={[styles.logoutButton, { backgroundColor: currentTheme.surface }]} onPress={handleLogout}>
          <Ionicons name="log-out" size={24} color="#dc3545" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  profileCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6347',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileInitials: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 16,
    color: '#6c757d',
    marginBottom: 15,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FF6347',
  },
  editButtonText: {
    color: '#FF6347',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6347',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e9ecef',
    marginHorizontal: 20,
  },
  menuContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    color: '#212529',
    marginLeft: 15,
    fontWeight: '500',
  },
  appInfo: {
    alignItems: 'center',
    marginVertical: 20,
  },
  appVersion: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 5,
  },
  appName: {
    fontSize: 16,
    color: '#212529',
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 30,
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dc3545',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutText: {
    color: '#dc3545',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
});

export default ProfileScreen;
