import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function App() {
  const testBackendConnection = async () => {
    try {
      const response = await fetch('http://10.113.6.133:5000/api/restaurants');
      const data = await response.json();
      Alert.alert('Success!', `Found ${data.length} restaurants`);
    } catch (error) {
      Alert.alert('Error', `Cannot connect to backend: ${error.message}`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Ionicons name="restaurant" size={60} color="#FF6347" />
        <Text style={styles.title}>🍕 Food Booking App</Text>
        <Text style={styles.subtitle}>Mobile Test Version</Text>
        
        <TouchableOpacity style={styles.button} onPress={testBackendConnection}>
          <Text style={styles.buttonText}>Test Backend Connection</Text>
        </TouchableOpacity>
        
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            ✅ App is running on mobile!
          </Text>
          <Text style={styles.infoText}>
            ✅ React Native components working
          </Text>
          <Text style={styles.infoText}>
            🔧 Testing backend connection...
          </Text>
        </View>

        <Text style={styles.debugText}>
          Backend URL: http://10.113.6.133:5000
        </Text>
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6347',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#FF6347',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 14,
    color: '#212529',
    textAlign: 'center',
    marginBottom: 8,
  },
  debugText: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
});
