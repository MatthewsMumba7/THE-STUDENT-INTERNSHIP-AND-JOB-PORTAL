const express = require('express');
const router = express.Router();
const internshipController = require('../controllers/internshipController');
const auth = require('../middleware/auth');

// GET /api/internships - Get all internships
router.get('/', internshipController.getAllInternships);

// GET /api/internships/:id - Get internship by ID
router.get('/:id', internshipController.getInternshipById);

// POST /api/internships - Create new internship (protected - employer)
router.post('/', auth, internshipController.createInternship);

module.exports = router;