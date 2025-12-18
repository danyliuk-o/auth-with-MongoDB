// Middleware to check if user is authenticated
export const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.isAuthenticated) {
    return next();
  }
  
  // If request accepts HTML, redirect to login page
  if (req.accepts('html')) {
    return res.redirect('/auth/login');
  }
  
  // Otherwise return JSON error
  res.status(401).json({
    error: 'Authentication required',
    message: 'Please login to access this page',
  });
};

// Middleware to check if user is admin (example)
export const isAdmin = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  
  res.status(403).json({
    error: 'Access forbidden',
    message: 'Admin privileges required',
  });
};
