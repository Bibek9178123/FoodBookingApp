# FoodBooking Admin Panel

A comprehensive admin panel for managing the FoodBooking application.

## Features

- **Dashboard**: Overview of users, restaurants, and bookings with key statistics
- **Users Management**: View and manage all registered users
- **Restaurants Management**: Add, edit, and delete restaurants
- **Bookings Management**: View and manage all bookings, update booking status

## Installation

1. Navigate to the admin panel directory:
   ```bash
   cd admin-panel
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open your browser and navigate to `http://localhost:3000`

## Usage

### Dashboard
- View total counts of users, restaurants, and bookings
- See recent bookings with their status

### Users Management
- View all registered users
- Search users by name or email
- View user details including join date and contact information

### Restaurants Management
- View all restaurants in a table format
- Add new restaurants with details like name, cuisine, location, etc.
- Edit existing restaurant information
- Delete restaurants (with confirmation)
- Search restaurants by name or cuisine

### Bookings Management
- View all bookings from all users
- Filter bookings by status (Confirmed, Completed, Cancelled)
- Search bookings by customer name or restaurant name
- Update booking status (Complete or Cancel bookings)

## API Endpoints Used

- `GET /api/admin/users` - Get all users
- `GET /api/admin/bookings` - Get all bookings
- `PATCH /api/admin/bookings/:id` - Update booking status
- `GET /api/restaurants` - Get all restaurants
- `POST /api/restaurants` - Create new restaurant
- `PUT /api/restaurants/:id` - Update restaurant
- `DELETE /api/restaurants/:id` - Delete restaurant
- `GET /api/admin/stats` - Get admin statistics

## Requirements

- Node.js
- React
- Backend server running on port 5000

## Notes

- Make sure the backend server is running before using the admin panel
- The admin panel runs on port 3000 by default
- All API calls are made to `http://localhost:5000/api`
