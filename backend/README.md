# Short Talez Backend API

This backend provides authentication API endpoints for the Short Talez mobile app using MongoDB and JWT.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
- `PORT`: Server port (default: 3000)
- `JWT_SECRET`: Secret key for JWT tokens (use a strong random string)
- `MONGODB_URI`: MongoDB connection string

4. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### POST /api/auth/signup
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name"
}
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "authMethod": "email"
  },
  "token": "jwt_token_here"
}
```

### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "authMethod": "email"
  },
  "token": "jwt_token_here"
}
```

### GET /api/auth/profile
Get user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name",
    "authMethod": "email"
  }
}
```

## MongoDB Connection

The app connects to MongoDB Atlas using the provided connection string. Make sure:
- Your IP address is whitelisted in MongoDB Atlas
- The database user has proper permissions
- The connection string is correct

## Security Notes

- Change `JWT_SECRET` to a strong random string in production
- Use HTTPS in production
- Implement rate limiting for authentication endpoints
- Add input validation and sanitization
- Consider adding refresh tokens for better security
