import express from 'express';
import User from '../models/User.js';
import { verifyPassword, hashPassword } from '../utils/password.js';

const router = express.Router();

// GET /auth/login - show login form
router.get('/login', (req, res) => {
  if (req.session.isAuthenticated) {
    return res.redirect('/admin');
  }
  res.render('login', { title: 'Login' });
});

// POST /auth/login - user login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.render('login', { title: 'Login', error: 'Username and password are required' });
  }

  try {
    // Find user in database
    const user = await User.findOne({ username });

    if (!user) {
      return res.render('login', { title: 'Login', error: 'Invalid username or password' });
    }

    // Verify password
    const isPasswordValid = verifyPassword(password, user.password);

    if (!isPasswordValid) {
      return res.render('login', { title: 'Login', error: 'Invalid username or password' });
    }

    // Set session
    req.session.user = {
      username: user.username,
      loggedInAt: new Date(),
    };
    req.session.isAuthenticated = true;

    return res.redirect('/admin');
  } catch (error) {
    console.error('Login error:', error);
    return res.render('login', { title: 'Login', error: 'An error occurred during login' });
  }
});

// POST /auth/logout - user logout
router.post('/logout', (req, res) => {
  if (req.session.user) {
    const username = req.session.user.username;

    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Logout error' });
      }

      return res.redirect('/auth/login');

    });
  } else {
    res.status(400).json({
      error: 'User not authenticated',
    });
  }
});

// GET /auth/register - show registration form
router.get('/register', (req, res) => {
  if (req.session.isAuthenticated) {
    return res.redirect('/admin');
  }
  res.render('register', { title: 'Register' });
});

// POST /auth/register - user registration
router.post('/register', async (req, res) => {
  const { username, password, confirmPassword } = req.body;

  if (!username || !password || !confirmPassword) {
    return res.render('register', { title: 'Register', error: 'All fields are required' });
  }

  if (password !== confirmPassword) {
    return res.render('register', { title: 'Register', error: 'Passwords do not match' });
  }

  if (password.length < 6) {
    return res.render('register', { title: 'Register', error: 'Password must be at least 6 characters long' });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ username });

    if (existingUser) {
      return res.render('register', { title: 'Register', error: 'Username already exists' });
    }

    // Hash password and create user
    const hashedPassword = hashPassword(password);

    const newUser = new User({
      username,
      password: hashedPassword,
    });

    await newUser.save();

    return res.render('login', { title: 'Login', message: 'Registration successful! Please login.' });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 11000) {
      return res.render('register', { title: 'Register', error: 'Username already exists' });
    }
    return res.render('register', { title: 'Register', error: 'An error occurred during registration' });
  }
});

// GET /auth/profile - get current user information
router.get('/profile', (req, res) => {
  if (req.session.isAuthenticated) {
    res.json({
      message: 'User profile',
      user: req.session.user,
      sessionID: req.sessionID,
    });
  } else {
    res.status(401).json({
      error: 'Authentication required',
    });
  }
});

export default router;
