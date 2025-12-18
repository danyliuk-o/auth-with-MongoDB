import express from 'express';
import dotenv from 'dotenv';
import connectDB from './db/mongoose.js';
import sessionConfig from './db/session.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Set up view engine
app.set('view engine', 'pug');
app.set('views', './views');

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session configuration with MongoDB storage
app.use(sessionConfig);

// Import routers
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';

// Use routers
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);

// Homepage
app.get('/', (req, res) => {
  // Increment views counter
  if (req.session.views) {
    req.session.views++;
  } else {
    req.session.views = 1;
  }
  
  res.render('index', {
    title: 'Home - Express.js with MongoDB',
    sessionID: req.sessionID,
    views: req.session.views,
    isAuthenticated: req.session.isAuthenticated,
    user: req.session.user,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Express work on: http://localhost:${PORT}`);
});
