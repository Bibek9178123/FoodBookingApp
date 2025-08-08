# Food Booking App

A React Native Expo app for discovering and booking tables at restaurants.

## Features

- 🏠 **Home Screen**: Browse available restaurants with ratings and cuisine types
- 🍽️ **Restaurant Details**: View restaurant information, hours, and contact details
- 📱 **Menu Browsing**: View restaurant menus with images and pricing
- 🛒 **Cart System**: Add items to cart with quantity management
- 📅 **Table Booking**: Book tables with date, time, and party size selection
- 👤 **User Profile**: Manage user information and preferences
- 📋 **Booking History**: View past and current bookings with status tracking

## Technologies Used

- React Native
- Expo
- React Navigation
- Expo Vector Icons
- AsyncStorage (for local data persistence)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd FoodBookingApp
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on your device:
- Install Expo Go app on your mobile device
- Scan the QR code from the terminal
- Or use an emulator:
  - `npm run android` (Android)
  - `npm run ios` (iOS - macOS only)
  - `npm run web` (Web browser)

## App Structure

```
src/
├── screens/
│   ├── HomeScreen.js          # Restaurant listing
│   ├── RestaurantScreen.js    # Restaurant details
│   ├── MenuScreen.js          # Menu with cart functionality
│   ├── BookingScreen.js       # Table booking form
│   ├── ProfileScreen.js       # User profile
│   └── BookingHistoryScreen.js # Booking history
├── components/
│   └── LoadingScreen.js       # Loading component
└── data/
    └── mockData.js           # Mock restaurant and menu data
```

## Key Features Explained

### Restaurant Discovery
- Browse restaurants with high-quality images
- Filter by cuisine type, rating, and price range
- View restaurant details including hours and contact info

### Menu System
- Interactive menu with food images
- Add/remove items from cart
- Real-time price calculation
- Quantity management for each item

### Booking System
- Date selector for next 7 days
- Time slot selection
- Party size selection (1-10 people)
- Customer information form
- Order summary integration

### User Management
- Profile management
- Booking history tracking
- Status-based booking management (Confirmed, Completed, Cancelled)

## Color Scheme

- Primary: #FF6347 (Tomato Red)
- Success: #28a745 (Green)
- Warning: #ffc107 (Yellow)
- Danger: #dc3545 (Red)
- Info: #007bff (Blue)
- Background: #f8f9fa (Light Gray)

## Future Enhancements

- [ ] User authentication and registration
- [ ] Real-time booking availability
- [ ] Push notifications for booking confirmations
- [ ] Restaurant reviews and ratings
- [ ] Favorite restaurants
- [ ] Payment integration
- [ ] GPS location services
- [ ] Search and filter functionality
- [ ] Social media integration
- [ ] Loyalty program

## Development

The app uses mock data for demonstration purposes. In a production environment, you would:

1. Replace mock data with API calls
2. Implement user authentication
3. Add payment processing
4. Set up push notifications
5. Implement real-time booking management
6. Add data persistence with a backend database

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please contact [your-bibekbibek9178@gamil.com](mailto:bibekbibek9178@gmail.com) or create an issue in the repository.
