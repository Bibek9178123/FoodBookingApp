import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const showAlert = (title, message) => {
    Alert.alert(title, message);
  };

  const renderHome = () => (
    <View style={styles.tabContent}>
      <Text style={styles.title}>🍕 Food Booking App</Text>
      <Text style={styles.subtitle}>Welcome to your food booking experience!</Text>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>✅ App is working!</Text>
        <Text style={styles.cardText}>
          This confirms that React Native is running properly on your mobile device.
        </Text>
      </View>

      <TouchableOpacity 
        style={styles.button}
        onPress={() => showAlert('Success!', 'The app is working perfectly on mobile!')}
      >
        <Text style={styles.buttonText}>Test Alert</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRestaurants = () => (
    <View style={styles.tabContent}>
      <Text style={styles.title}>🏪 Restaurants</Text>
      <Text style={styles.subtitle}>Restaurant listings will appear here</Text>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>No restaurants yet</Text>
        <Text style={styles.cardText}>
          Restaurant owners can add their restaurants here.
        </Text>
      </View>
    </View>
  );

  const renderProfile = () => (
    <View style={styles.tabContent}>
      <Text style={styles.title}>👤 Profile</Text>
      <Text style={styles.subtitle}>Manage your account</Text>
      
      <View style={styles.card}>
        <Text style={styles.cardTitle}>User Information</Text>
        
        <Text style={styles.label}>Name:</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor="#999"
        />
        
        <Text style={styles.label}>Email:</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          placeholderTextColor="#999"
          keyboardType="email-address"
        />
        
        <TouchableOpacity 
          style={styles.button}
          onPress={() => showAlert('Saved!', `Name: ${name}\nEmail: ${email}`)}
        >
          <Text style={styles.buttonText}>Save Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return renderHome();
      case 'restaurants':
        return renderRestaurants();
      case 'profile':
        return renderProfile();
      default:
        return renderHome();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {renderTabContent()}
      </ScrollView>
      
      {/* Bottom Tab Navigation */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'home' && styles.activeTab]}
          onPress={() => setActiveTab('home')}
        >
          <Text style={[styles.tabText, activeTab === 'home' && styles.activeTabText]}>
            🏠 Home
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'restaurants' && styles.activeTab]}
          onPress={() => setActiveTab('restaurants')}
        >
          <Text style={[styles.tabText, activeTab === 'restaurants' && styles.activeTabText]}>
            🏪 Restaurants
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'profile' && styles.activeTab]}
          onPress={() => setActiveTab('profile')}
        >
          <Text style={[styles.tabText, activeTab === 'profile' && styles.activeTabText]}>
            👤 Profile
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 20,
    paddingBottom: 100, // Space for tab bar
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6347',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 10,
  },
  cardText: {
    fontSize: 14,
    color: '#6c757d',
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#FF6347',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#212529',
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  activeTab: {
    backgroundColor: '#FF6347',
  },
  tabText: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
  },
});
