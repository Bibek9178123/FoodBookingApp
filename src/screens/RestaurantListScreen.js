import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AuthService from '../services/authService';

const RestaurantListScreen = ({ navigation }) => {
  const [restaurants, setRestaurants] = useState([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [favoriteRestaurants, setFavoriteRestaurants] = useState(new Set());
  const [filters, setFilters] = useState({
    priceRange: 'all',
    cuisine: 'all',
    rating: 'all',
    vegOnly: 'all',
    sortBy: 'name'
  });

  useEffect(() => {
    fetchRestaurants();
    loadFavorites();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [restaurants, searchQuery, filters]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const result = await AuthService.getRestaurants();
      if (result.success) {
        setRestaurants(result.restaurants);
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch restaurants');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...restaurants];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(restaurant => 
        restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply price range filter
    if (filters.priceRange !== 'all') {
      filtered = filtered.filter(restaurant => 
        restaurant.priceRange === filters.priceRange
      );
    }

    // Apply cuisine filter
    if (filters.cuisine !== 'all') {
      filtered = filtered.filter(restaurant => 
        restaurant.cuisine.toLowerCase() === filters.cuisine.toLowerCase()
      );
    }

    // Apply rating filter
    if (filters.rating !== 'all') {
      const minRating = parseFloat(filters.rating);
      filtered = filtered.filter(restaurant => 
        restaurant.rating >= minRating
      );
    }

    // Apply vegetarian filter
    if (filters.vegOnly !== 'all') {
      if (filters.vegOnly === 'veg') {
        filtered = filtered.filter(restaurant => restaurant.vegOnly === true);
      } else if (filters.vegOnly === 'nonveg') {
        filtered = filtered.filter(restaurant => restaurant.vegOnly === false);
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
          return b.rating - a.rating;
        case 'priceRange':
          return a.priceRange.localeCompare(b.priceRange);
        default:
          return 0;
      }
    });

    setFilteredRestaurants(filtered);
  };

  const clearFilters = () => {
    setFilters({
      priceRange: 'all',
      cuisine: 'all',
      rating: 'all',
      vegOnly: 'all',
      sortBy: 'name'
    });
    setSearchQuery('');
  };

  const getCuisineTypes = () => {
    const cuisines = [...new Set(restaurants.map(r => r.cuisine))];
    return cuisines;
  };

  const loadFavorites = async () => {
    try {
      const result = await AuthService.getFavoriteRestaurants();
      if (result.success) {
        const favoriteIds = new Set(result.favorites.map(fav => fav.restaurantId));
        setFavoriteRestaurants(favoriteIds);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const toggleFavorite = async (restaurant) => {
    try {
      const isFavorite = favoriteRestaurants.has(restaurant._id);
      
      if (isFavorite) {
        const result = await AuthService.removeFavoriteRestaurant(restaurant._id);
        if (result.success) {
          setFavoriteRestaurants(prev => {
            const newSet = new Set(prev);
            newSet.delete(restaurant._id);
            return newSet;
          });
        } else {
          Alert.alert('Error', result.message);
        }
      } else {
        const result = await AuthService.addFavoriteRestaurant({
          restaurantId: restaurant._id,
          restaurantName: restaurant.name,
          restaurantImage: restaurant.image,
          cuisine: restaurant.cuisine,
          rating: restaurant.rating,
          location: restaurant.location
        });
        if (result.success) {
          setFavoriteRestaurants(prev => new Set(prev).add(restaurant._id));
        } else {
          Alert.alert('Error', result.message);
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'Failed to update favorite status');
    }
  };

  const renderRestaurant = ({ item }) => (
    <TouchableOpacity
      style={styles.restaurantCard}
      onPress={() => navigation.navigate('Restaurant', { restaurant: item })}
    >
      <Image source={{ uri: item.image }} style={styles.restaurantImage} />
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>{item.name}</Text>
        <Text style={styles.restaurantCuisine}>{item.cuisine}</Text>
        <Text style={styles.restaurantDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.restaurantDetails}>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.rating}>{item.rating}</Text>
          </View>
          <Text style={styles.priceRange}>{item.priceRange}</Text>
          <View style={styles.locationContainer}>
            <Ionicons name="location" size={14} color="#6c757d" />
            <Text style={styles.location} numberOfLines={1}>{item.location}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={(e) => {
          e.stopPropagation();
          toggleFavorite(item);
        }}
      >
        <Ionicons
          name={favoriteRestaurants.has(item._id) ? 'heart' : 'heart-outline'}
          size={24}
          color={favoriteRestaurants.has(item._id) ? '#FF6347' : '#6c757d'}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderFilterModal = () => (
    <Modal
      visible={showFilters}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter Restaurants</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <Ionicons name="close" size={24} color="#212529" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalBody}>
            {/* Price Range Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Price Range</Text>
              <View style={styles.filterOptions}>
                {['all', '$', '$$', '$$$'].map(price => (
                  <TouchableOpacity
                    key={price}
                    style={[
                      styles.filterOption,
                      filters.priceRange === price && styles.filterOptionSelected
                    ]}
                    onPress={() => setFilters({...filters, priceRange: price})}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      filters.priceRange === price && styles.filterOptionTextSelected
                    ]}>
                      {price === 'all' ? 'All' : price}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Cuisine Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Cuisine</Text>
              <View style={styles.filterOptions}>
                <TouchableOpacity
                  style={[
                    styles.filterOption,
                    filters.cuisine === 'all' && styles.filterOptionSelected
                  ]}
                  onPress={() => setFilters({...filters, cuisine: 'all'})}
                >
                  <Text style={[
                    styles.filterOptionText,
                    filters.cuisine === 'all' && styles.filterOptionTextSelected
                  ]}>
                    All
                  </Text>
                </TouchableOpacity>
                {getCuisineTypes().map(cuisine => (
                  <TouchableOpacity
                    key={cuisine}
                    style={[
                      styles.filterOption,
                      filters.cuisine === cuisine && styles.filterOptionSelected
                    ]}
                    onPress={() => setFilters({...filters, cuisine: cuisine})}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      filters.cuisine === cuisine && styles.filterOptionTextSelected
                    ]}>
                      {cuisine}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Rating Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Minimum Rating</Text>
              <View style={styles.filterOptions}>
                {['all', '3', '4', '4.5'].map(rating => (
                  <TouchableOpacity
                    key={rating}
                    style={[
                      styles.filterOption,
                      filters.rating === rating && styles.filterOptionSelected
                    ]}
                    onPress={() => setFilters({...filters, rating: rating})}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      filters.rating === rating && styles.filterOptionTextSelected
                    ]}>
                      {rating === 'all' ? 'All' : `${rating}+ ⭐`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Vegetarian Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Food Type</Text>
              <View style={styles.filterOptions}>
                {[
                  { key: 'all', label: 'All' },
                  { key: 'veg', label: '🥬 Vegetarian' },
                  { key: 'nonveg', label: '🍖 Non-Vegetarian' }
                ].map(food => (
                  <TouchableOpacity
                    key={food.key}
                    style={[
                      styles.filterOption,
                      filters.vegOnly === food.key && styles.filterOptionSelected
                    ]}
                    onPress={() => setFilters({...filters, vegOnly: food.key})}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      filters.vegOnly === food.key && styles.filterOptionTextSelected
                    ]}>
                      {food.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Sort By Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Sort By</Text>
              <View style={styles.filterOptions}>
                {[
                  { key: 'name', label: 'Name' },
                  { key: 'rating', label: 'Rating' },
                  { key: 'priceRange', label: 'Price' }
                ].map(sort => (
                  <TouchableOpacity
                    key={sort.key}
                    style={[
                      styles.filterOption,
                      filters.sortBy === sort.key && styles.filterOptionSelected
                    ]}
                    onPress={() => setFilters({...filters, sortBy: sort.key})}
                  >
                    <Text style={[
                      styles.filterOptionText,
                      filters.sortBy === sort.key && styles.filterOptionTextSelected
                    ]}>
                      {sort.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[styles.modalButton, styles.clearButton]}
              onPress={clearFilters}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.applyButton]}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="restaurant" size={64} color="#6c757d" />
      <Text style={styles.emptyStateText}>
        {searchQuery || filters.priceRange !== 'all' || filters.cuisine !== 'all' || filters.rating !== 'all' || filters.vegOnly !== 'all'
          ? 'No restaurants match your filters'
          : 'No restaurants available'}
      </Text>
      {(searchQuery || filters.priceRange !== 'all' || filters.cuisine !== 'all' || filters.rating !== 'all' || filters.vegOnly !== 'all') && (
        <TouchableOpacity style={styles.clearFiltersButton} onPress={clearFilters}>
          <Text style={styles.clearFiltersButtonText}>Clear Filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6347" />
          <Text style={styles.loadingText}>Loading restaurants...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header with search and filter */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#6c757d" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search restaurants..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#6c757d"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#6c757d" />
            </TouchableOpacity>
          ) : null}
        </View>
        
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Ionicons name="filter" size={20} color="#FF6347" />
          <Text style={styles.filterButtonText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* Results count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsText}>
          {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? 's' : ''} found
        </Text>
        <TouchableOpacity onPress={fetchRestaurants}>
          <Ionicons name="refresh" size={20} color="#FF6347" />
        </TouchableOpacity>
      </View>

      {/* Restaurant List */}
      <FlatList
        data={filteredRestaurants}
        renderItem={renderRestaurant}
        keyExtractor={(item) => item._id}
        contentContainerStyle={[
          styles.listContainer,
          filteredRestaurants.length === 0 && styles.emptyListContainer
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        refreshing={loading}
        onRefresh={fetchRestaurants}
      />

      {/* Filter Modal */}
      {renderFilterModal()}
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
  restaurantCard: {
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
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  restaurantImage: {
    width: 120,
    height: 100,
  },
  restaurantInfo: {
    flex: 1,
    padding: 15,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 5,
  },
  restaurantCuisine: {
    fontSize: 14,
    color: '#FF6347',
    fontWeight: '600',
    marginBottom: 5,
  },
  restaurantDescription: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 10,
    lineHeight: 16,
  },
  restaurantDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
    color: '#212529',
  },
  priceRange: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#28a745',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: 12,
    color: '#6c757d',
    marginLeft: 2,
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  // Loading styles
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6c757d',
  },
  // Header styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 25,
    paddingHorizontal: 15,
    marginRight: 10,
    height: 40,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#212529',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#FF6347',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterButtonText: {
    color: '#FF6347',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
  },
  // Results header
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  resultsText: {
    fontSize: 14,
    color: '#6c757d',
    fontWeight: '500',
  },
  // Empty state
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 20,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  clearFiltersButton: {
    backgroundColor: '#FF6347',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  clearFiltersButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
  },
  modalBody: {
    padding: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: '#6c757d',
    marginRight: 10,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  applyButton: {
    backgroundColor: '#FF6347',
    marginLeft: 10,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Filter styles
  filterSection: {
    marginBottom: 25,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginBottom: 8,
  },
  filterOptionSelected: {
    backgroundColor: '#FF6347',
    borderColor: '#FF6347',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#212529',
    fontWeight: '500',
  },
  filterOptionTextSelected: {
    color: '#fff',
  },
});

export default RestaurantListScreen;
