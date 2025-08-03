import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { restaurants } from '../data/mockData';
import { AuthService } from '../services/AuthService';

const FoodScreen = ({ navigation }) => {
  const [favoriteFoods, setFavoriteFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  // Extract all food items from all restaurants
  const allFoodItems = restaurants.flatMap(restaurant => 
    restaurant.menu.map(item => ({
      ...item,
      restaurantName: restaurant.name,
      restaurantId: restaurant.id,
      restaurant: restaurant
    }))
  );

  // Load favorite foods on component mount
  useEffect(() => {
    loadFavoriteFoods();
  }, []);

  const loadFavoriteFoods = async () => {
    try {
      const favorites = await AuthService.getFavoriteFoods();
      setFavoriteFoods(favorites);
    } catch (error) {
      console.error('Error loading favorite foods:', error);
      Alert.alert('Error', 'Failed to load favorite foods');
    } finally {
      setLoading(false);
    }
  };

  const handleFavoriteToggle = async (foodItem) => {
    try {
      const isFavorite = favoriteFoods.some(fav => fav.id === foodItem.id && fav.restaurantId === foodItem.restaurantId);
      
      if (isFavorite) {
        await AuthService.removeFavoriteFood(foodItem.id);
        setFavoriteFoods(prev => prev.filter(fav => !(fav.id === foodItem.id && fav.restaurantId === foodItem.restaurantId)));
      } else {
        const favoriteFood = {
          restaurantId: foodItem.restaurantId,
          restaurantName: foodItem.restaurantName,
          foodId: foodItem.id,
          foodName: foodItem.name,
          foodPrice: foodItem.price,
          foodDescription: foodItem.description || '',
          foodCategory: foodItem.category || '',
          foodImage: foodItem.image,
        };
        await AuthService.addFavoriteFood(favoriteFood);
        setFavoriteFoods(prev => [...prev, foodItem]);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'Failed to update favorite');
    }
  };

  const isFavorite = (foodItem) => {
    return favoriteFoods.some(fav => fav.id === foodItem.id && fav.restaurantId === foodItem.restaurantId);
  };

  const renderFoodItem = ({ item }) => (
    <TouchableOpacity
      style={styles.foodCard}
      onPress={() => navigation.navigate('Restaurant', { restaurant: item.restaurant })}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.image }} style={styles.foodImage} />
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => handleFavoriteToggle(item)}
        >
          <Ionicons
            name={isFavorite(item) ? "heart" : "heart-outline"}
            size={24}
            color={isFavorite(item) ? "#FF6347" : "#fff"}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.foodInfo}>
        <Text style={styles.foodName}>{item.name}</Text>
        <Text style={styles.foodCategory}>{item.category}</Text>
        <Text style={styles.foodDescription}>{item.description}</Text>
        <View style={styles.foodFooter}>
          <Text style={styles.foodPrice}>₹{item.price}</Text>
          <View style={styles.restaurantInfo}>
            <Ionicons name="restaurant" size={14} color="#6c757d" />
            <Text style={styles.restaurantName}>{item.restaurantName}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <FlatList
        data={allFoodItems}
        renderItem={renderFoodItem}
        keyExtractor={(item) => `${item.restaurantId}-${item.id}`}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listContainer: {
    padding: 15,
  },
  foodCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
  },
  foodImage: {
    width: '100%',
    height: 150,
  },
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  foodInfo: {
    padding: 15,
  },
  foodName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 5,
  },
  foodCategory: {
    fontSize: 14,
    color: '#FF6347',
    fontWeight: '600',
    marginBottom: 5,
  },
  foodDescription: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 10,
    lineHeight: 20,
  },
  foodFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
  },
  restaurantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  restaurantName: {
    fontSize: 12,
    color: '#6c757d',
    marginLeft: 4,
  },
});

export default FoodScreen;
