const express = require('express');
const router = express.Router();
const employerController = require('../controllers/employerController');
const auth = require('../middleware/auth');

// Public routes
router.post('/register', employerController.register);
router.post('/login', employerController.login);

// Protected employer routes
router.get('/profile', auth, employerController.getProfile);
router.put('/profile', auth, employerController.updateProfile);
router.get('/internships', auth, employerController.getMyInternships);
router.get('/applications', auth, employerController.getMyApplications);
router.get('/dashboard/stats', auth, employerController.getDashboardStats);
router.get('/dashboard/recent-applications', auth, employerController.getRecentApplications);

module.exports = router;