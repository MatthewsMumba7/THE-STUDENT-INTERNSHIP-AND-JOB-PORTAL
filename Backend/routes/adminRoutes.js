// Backend/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');

// Admin summary
router.get('/summary', auth, adminController.getSummary);

// Users management
router.get('/users', auth, adminController.getUsers);
router.put('/users/:role/:id/active', auth, adminController.toggleUserActive);

// Employer verification
router.put('/users/employer/:id/verify', auth, adminController.toggleEmployerVerification);

// Job management
router.get('/jobs', auth, adminController.getJobs);
router.put('/jobs/:id/active', auth, adminController.toggleJobActive);

module.exports = router;
