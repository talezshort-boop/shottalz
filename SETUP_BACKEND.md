# Backend Setup Instructions

## Quick Start

1. **Navigate to backend folder:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Verify server is running:**
   - You should see: `Server running on port 3000`
   - You should see: `✅ MongoDB connected successfully`

## Testing on Physical Device or Android Emulator

If you're testing on a **physical device** or **Android emulator**, you need to use your computer's IP address instead of `localhost`.

### Find Your IP Address:

**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter (usually starts with 192.168.x.x or 10.x.x.x)

**Mac/Linux:**
```bash
ifconfig
```
Look for "inet" address (usually starts with 192.168.x.x or 10.x.x.x)

### Update API URL:

1. Open `src/services/apiClient.ts`
2. Find the `API_BASE_URL` constant
3. Replace `localhost` with your IP address:
   ```typescript
   const API_BASE_URL = __DEV__ 
     ? 'http://192.168.1.100:3000/api' // Replace 192.168.1.100 with your IP
     : 'https://your-api-domain.com/api';
   ```

### Platform-Specific Notes:

- **iOS Simulator**: `localhost` works fine
- **Android Emulator**: Uses `10.0.2.2` (already configured in code)
- **Physical Device**: Must use your computer's IP address
- **Web**: `localhost` works fine

## MongoDB Connection

The server is configured to connect to MongoDB Atlas. Make sure:

1. **IP Whitelisting**: Your IP is whitelisted in MongoDB Atlas
   - Go to MongoDB Atlas Dashboard
   - Network Access > Add IP Address
   - Add `0.0.0.0/0` for development (allows all IPs)

2. **Database User**: Has proper permissions
   - Go to Database Access
   - User: `talezshort_db_user`
   - Should have `readWrite` permissions

## Troubleshooting

### "Network Error" in App

- ✅ Check if backend server is running (`npm start` in backend folder)
- ✅ Check if MongoDB is connected (should see success message)
- ✅ If on physical device, make sure device and computer are on same WiFi
- ✅ Update API URL with your computer's IP address (not localhost)
- ✅ Check firewall isn't blocking port 3000

### "MongoDB connection error"

- ✅ Check IP is whitelisted in MongoDB Atlas
- ✅ Verify username and password are correct
- ✅ Check database user has proper permissions

### Test Backend Manually

You can test if the backend is working by visiting:
- Health check: `http://localhost:3000/api/health`
- Should return: `{"status":"OK","message":"Short Talez API is running"}`

## API Endpoints

- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires auth token)
- `GET /api/health` - Health check
