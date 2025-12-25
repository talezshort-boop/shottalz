// Backend API Server for Short Talez
// Run with: node server.js
// Make sure to install: npm install express mongoose jsonwebtoken bcryptjs cors dotenv

const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

// MongoDB connection
// Format: mongodb+srv://username:password@cluster.mongodb.net/database?options
const MONGODB_USERNAME = 'talezshort_db_user';
const MONGODB_PASSWORD = 'bekKIDCJjn3cIw4O';
const MONGODB_CLUSTER = 'cluster0.nexvefr.mongodb.net';
const MONGODB_DATABASE = 'shorttalez';

// URL encode the password in case it has special characters
const encodedPassword = encodeURIComponent(MONGODB_PASSWORD);
const MONGODB_URI = `mongodb+srv://${MONGODB_USERNAME}:${encodedPassword}@${MONGODB_CLUSTER}/${MONGODB_DATABASE}?retryWrites=true&w=majority`;

console.log('Attempting to connect to MongoDB...');
console.log('Cluster:', MONGODB_CLUSTER);
console.log('Database:', MONGODB_DATABASE);

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 10000, // Timeout after 10s
  socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
})
.then(() => {
  console.log('✅ MongoDB connected successfully');
  console.log('Database:', MONGODB_DATABASE);
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err.message);
  console.error('Error details:', {
    name: err.name,
    code: err.code,
    codeName: err.codeName,
  });
  
  if (err.code === 8000 || err.codeName === 'AtlasError') {
    console.error('\n⚠️  Authentication failed. Please check:');
    console.error('1. Username and password are correct');
    console.error('2. Your IP address is whitelisted in MongoDB Atlas');
    console.error('3. Database user has proper permissions');
    console.error('\nTo whitelist your IP:');
    console.error('1. Go to MongoDB Atlas Dashboard');
    console.error('2. Network Access > Add IP Address');
    console.error('3. Add "0.0.0.0/0" for all IPs (development only) or your specific IP');
  }
  
  process.exit(1);
});

// Middleware
app.use(cors({
  origin: '*', // Allow all origins in development (restrict in production)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// User Schema
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  photo: {
    type: String,
    default: null,
  },
  authMethod: {
    type: String,
    enum: ['email', 'google'],
    default: 'email',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const User = mongoose.model('User', userSchema);

// JWT Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Sign Up
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validation
    if (!email || !password || !name) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      name,
      authMethod: 'email',
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Return user data (without password)
    res.status(201).json({
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        photo: user.photo,
        authMethod: user.authMethod,
      },
      token,
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Return user data (without password)
    res.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        photo: user.photo,
        authMethod: user.authMethod,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Get User Profile (Protected Route)
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        photo: user.photo,
        authMethod: user.authMethod,
      },
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Short Talez API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}/api`);
});
