import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthService from '../services/authService';
import { useTheme } from '../contexts/ThemeContext';

const HomeScreen = ({ navigation, user }) => {
  const { currentTheme } = useTheme();
  const [restaurants, setRestaurants] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [headerOpacity] = useState(new Animated.Value(0));
  const [listOpacity] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  useEffect(() => {
    // Animate header entrance
    Animated.timing(headerOpacity, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
    
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 600,
      useNativeDriver: true,
    }).start();
    
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const result = await AuthService.getRestaurants();
      if (result.success) {
        setRestaurants(result.restaurants);
        // Extract all food items from all restaurants
        const allFoodItems = [];
        result.restaurants.forEach(restaurant => {
          if (restaurant.menu && restaurant.menu.length > 0) {
            restaurant.menu.forEach(food => {
              allFoodItems.push({
                ...food,
                restaurantId: restaurant._id,
                restaurantName: restaurant.name,
                restaurantImage: restaurant.image,
                restaurantCuisine: restaurant.cuisine,
                restaurantLocation: restaurant.location,
                restaurantRating: restaurant.rating,
              });
            });
          }
        });
        setFoodItems(allFoodItems);
        
        // Animate food list entrance
        Animated.timing(listOpacity, {
          toValue: 1,
          duration: 600,
          delay: 300,
          useNativeDriver: true,
        }).start();
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderFoodItem = ({ item, index }) => {
    return (
      <Animated.View
        style={[
          styles.foodCard,
          {
            opacity: listOpacity,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Restaurant', { restaurant: {
            _id: item.restaurantId,
            name: item.restaurantName,
            image: item.restaurantImage,
            cuisine: item.restaurantCuisine,
            location: item.restaurantLocation,
            rating: item.restaurantRating,
          }})}
          style={styles.touchableCard}
        >
          <View style={styles.imageContainer}>
            <Image source={{ uri: item.image }} style={styles.foodImage} />
            {item.price < 10 && (
              <View style={styles.dealBadge}>
                <Text style={styles.dealText}>Deal!</Text>
              </View>
            )}
          </View>
          <View style={styles.foodInfo}>
            <Text style={styles.foodName}>{item.name}</Text>
            <Text style={styles.foodPrice}>₹{item.price}</Text>
            <Text style={styles.foodDescription} numberOfLines={2}>{item.description}</Text>
            <View style={styles.foodDetails}>
              <View style={styles.restaurantTag}>
                <Ionicons name="restaurant" size={14} color="#FF6347" />
                <Text style={styles.restaurantNameTag}>{item.restaurantName}</Text>
              </View>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={14} color="#FFD700" />
                <Text style={styles.rating}>{item.restaurantRating}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const styles = getStyles(currentTheme);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={currentTheme.isDark ? "light-content" : "dark-content"} backgroundColor={currentTheme.colors.background} />
      <Animated.View 
        style={[
          styles.header,
          {
            opacity: headerOpacity,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <Text style={styles.welcomeText}>Welcome back, {user?.name || 'User'}!</Text>
        <Text style={styles.appName}>FoodBooking</Text>
        <Text style={styles.subtitle}>Discover delicious food from all restaurants</Text>
      </Animated.View>
      
      {loading ? (
        <ActivityIndicator size="large" color="#FF6347" style={styles.loader} />
      ) : foodItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="restaurant" size={60} color={currentTheme.colors.textSecondary} />
          <Text style={styles.emptyText}>No food items available</Text>
          <Text style={styles.emptySubtext}>Check back later for new food items</Text>
        </View>
      ) : (
        <FlatList
          data={foodItems}
          renderItem={renderFoodItem}
          keyExtractor={(item) => item._id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </SafeAreaView>
  );
};

const getStyles = (theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: 20,
    paddingTop: 10,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  welcomeText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    fontWeight: '400',
  },
  appName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6347',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  foodCard: {
    backgroundColor: theme.colors.cardBackground,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  touchableCard: {
    flexDirection: 'row',
  },
  imageContainer: {
    position: 'relative',
  },
  dealBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF6347',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  dealText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  foodImage: {
    width: 120,
    height: 120,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  foodInfo: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  foodName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  foodPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745',
    marginBottom: 5,
  },
  foodDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 10,
    lineHeight: 18,
  },
  foodDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restaurantTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.inputBackground,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    maxWidth: '60%',
  },
  separator: {
    height: 5,
  },
  restaurantNameTag: {
    fontSize: 12,
    color: '#FF6347',
    fontWeight: '600',
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  loader: {
    marginTop: 50,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});

export default HomeScreen;
