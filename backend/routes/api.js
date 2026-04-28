const express = require('express');
const router = express.Router();

const incidentController = require('../controllers/incidentController');
const volunteerController = require('../controllers/volunteerController');

// ======================
// HEALTH CHECK
// ======================
router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'backend' });
});

// ======================
// INCIDENT ROUTES
// ======================
// Directly passing the controller functions
router.post('/incidents/report', incidentController.reportIncident);

// Updated to match the export name in incidentController.js
router.get('/incidents', incidentController.getAllIncidents); 

// ======================
// VOLUNTEER ROUTES
// ======================
router.get('/volunteers', volunteerController.getVolunteers);
router.post('/volunteers/assign', volunteerController.assignTask);

module.exports = router;