// Backend/middleware/isAdmin.js
module.exports = (req, res, next) => {
  try {
    const user = req.user;
    if (!user || user.type !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  } catch (error) {
    console.error('isAdmin middleware error:', error);
    res.status(500).json({ error: 'Authorization error' });
  }
};
