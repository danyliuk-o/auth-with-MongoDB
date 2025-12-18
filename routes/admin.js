import express from 'express';
import { isAuthenticated } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication middleware to all admin routes
router.use(isAuthenticated);

// GET /admin - admin dashboard
router.get('/', (req, res) => {
  return res.render('admin', {
    title: 'Admin Panel',
    user: req.session.user,
    adminData: {
      totalUsers: 150,
      activeUsers: 42,
      totalSessions: 89,
    },
  });


});


export default router;
