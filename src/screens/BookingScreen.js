import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { timeSlots, partySize } from '../data/mockData';
import authService from '../services/authService';

const BookingScreen = ({ route, navigation }) => {
  const { restaurant, cart = [] } = route.params;
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedPartySize, setSelectedPartySize] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Generate next 7 days for booking
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        date: date.toISOString().split('T')[0],
        display: date.toLocaleDateString('en-US', { 
          weekday: 'short', 
          month: 'short', 
          day: 'numeric' 
        })
      });
    }
    return dates;
  };

  const availableDates = generateDates();

  const getTotalPrice = () => {
    // Since we're doing table reservations, not food orders, set a base price
    return '0.00';
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime || !selectedPartySize || !customerName || !customerPhone) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    console.log('Restaurant object:', restaurant);
    console.log('Restaurant ID:', restaurant._id || restaurant.id);

    const bookingData = {
      restaurantId: restaurant._id || restaurant.id,
      restaurantName: restaurant.name,
      date: selectedDate,
      time: selectedTime,
      partySize: selectedPartySize,
      customerName,
      customerPhone,
      specialRequests,
      cart: [],
      totalPrice: '0.00',
    };

    console.log('Booking data to send:', bookingData);

    setIsLoading(true);
    try {
      const response = await authService.createBooking(bookingData);
      
      if (response.success) {
        // Navigate to payment screen with booking details
        navigation.navigate('Payment', {
          booking: response.booking,
          restaurant: restaurant,
          totalPrice: getTotalPrice(),
        });
      } else {
        Alert.alert('Booking Failed', response.message || 'Failed to create booking. Please try again.');
      }
    } catch (error) {
      console.error('Booking error:', error);
      Alert.alert('Error', 'An error occurred while creating your booking. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderDateSelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorTitle}>Select Date</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {availableDates.map((dateObj, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.dateButton,
              selectedDate === dateObj.date && styles.selectedButton,
            ]}
            onPress={() => setSelectedDate(dateObj.date)}
          >
            <Text
              style={[
                styles.dateText,
                selectedDate === dateObj.date && styles.selectedText,
              ]}
            >
              {dateObj.display}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderTimeSelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorTitle}>Select Time</Text>
      <View style={styles.timeGrid}>
        {timeSlots.map((time, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.timeButton,
              selectedTime === time && styles.selectedButton,
            ]}
            onPress={() => setSelectedTime(time)}
          >
            <Text
              style={[
                styles.timeText,
                selectedTime === time && styles.selectedText,
              ]}
            >
              {time}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderPartySizeSelector = () => (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorTitle}>Party Size</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {partySize.map((size, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.partySizeButton,
              selectedPartySize === size && styles.selectedButton,
            ]}
            onPress={() => setSelectedPartySize(size)}
          >
            <Text
              style={[
                styles.partySizeText,
                selectedPartySize === size && styles.selectedText,
              ]}
            >
              {size}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#212529" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Table</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.restaurantInfo}>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <Text style={styles.restaurantDetails}>
            {restaurant.cuisine} • {restaurant.location}
          </Text>
        </View>

        {renderDateSelector()}
        {renderTimeSelector()}
        {renderPartySizeSelector()}

        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Customer Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Full Name *</Text>
            <TextInput
              style={styles.textInput}
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Enter your full name"
              placeholderTextColor="#6c757d"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Phone Number *</Text>
            <TextInput
              style={styles.textInput}
              value={customerPhone}
              onChangeText={setCustomerPhone}
              placeholder="Enter your phone number"
              placeholderTextColor="#6c757d"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Special Requests (Optional)</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={specialRequests}
              onChangeText={setSpecialRequests}
              placeholder="Any special requests or dietary requirements?"
              placeholderTextColor="#6c757d"
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Table reservation summary */}
        <View style={styles.reservationSummary}>
          <Text style={styles.sectionTitle}>Reservation Summary</Text>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Restaurant:</Text>
            <Text style={styles.summaryValue}>{restaurant.name}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Date:</Text>
            <Text style={styles.summaryValue}>{selectedDate || 'Not selected'}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Time:</Text>
            <Text style={styles.summaryValue}>{selectedTime || 'Not selected'}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Party Size:</Text>
            <Text style={styles.summaryValue}>{selectedPartySize || 'Not selected'} people</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Reservation Fee:</Text>
            <Text style={styles.summaryValue}>Free</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
          <Ionicons name="calendar" size={24} color="#fff" />
          <Text style={styles.bookButtonText}>Confirm Booking</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
  },
  placeholder: {
    width: 24,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  restaurantInfo: {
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
  restaurantName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 5,
  },
  restaurantDetails: {
    fontSize: 16,
    color: '#6c757d',
  },
  selectorContainer: {
    marginBottom: 25,
  },
  selectorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 15,
  },
  dateButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  selectedButton: {
    backgroundColor: '#FF6347',
    borderColor: '#FF6347',
  },
  dateText: {
    fontSize: 14,
    color: '#212529',
    fontWeight: '600',
  },
  selectedText: {
    color: '#fff',
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#e9ecef',
    width: '30%',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    color: '#212529',
    fontWeight: '600',
  },
  partySizeButton: {
    backgroundColor: '#fff',
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
  },
  partySizeText: {
    fontSize: 16,
    color: '#212529',
    fontWeight: '600',
  },
  formContainer: {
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 15,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#212529',
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  orderSummary: {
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
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  orderItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    flex: 1,
  },
  orderItemDetails: {
    fontSize: 14,
    color: '#6c757d',
  },
  orderTotal: {
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#e9ecef',
    marginTop: 10,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
    textAlign: 'right',
  },
  bookButton: {
    backgroundColor: '#28a745',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 10,
  },
  reservationSummary: {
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
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f9fa',
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  summaryValue: {
    fontSize: 16,
    color: '#6c757d',
  },
});

export default BookingScreen;
